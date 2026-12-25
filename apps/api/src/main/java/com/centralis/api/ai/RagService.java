package com.centralis.api.ai;

import com.centralis.api.documents.DocumentRecord;
import com.centralis.api.documents.DocumentRepository;
import com.centralis.api.documents.QuotaStatus;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Coordinates end-to-end RAG queries across ChromaDB vector store and PostgreSQL document metadata,
 * with cached ChromaDB health probes and optional MCP workspace quota context.
 */
@Service
public class RagService {

  private static final long HEALTH_CACHE_MILLIS = 10_000L;
  private static final String COLLECTION_NAME = "centralis_documents";

  private final DocumentRepository documentRepository;
  private final String chromaBaseUrl;
  private final HttpClient httpClient;
  private final ObjectMapper objectMapper = new ObjectMapper();

  private volatile long lastHealthCheckMs = 0L;
  private volatile boolean cachedHealth = false;

  public record RagCitation(String documentId, String title, String fileName, double score) {}

  public record McpWorkspaceContext(long usedDocuments, long maxDocuments, long usedBytes) {}

  public record RagQueryResult(
      String answer,
      List<RagCitation> citations,
      boolean chromaReachable,
      boolean useMcp,
      String engine,
      McpWorkspaceContext mcpContext) {}

  public RagService(
      DocumentRepository documentRepository,
      @Value("${app.chroma.url:http://localhost:8000}") String chromaBaseUrl) {
    this.documentRepository = documentRepository;
    this.chromaBaseUrl =
        chromaBaseUrl.endsWith("/")
            ? chromaBaseUrl.substring(0, chromaBaseUrl.length() - 1)
            : chromaBaseUrl;
    this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
  }

  public boolean isChromaHealthy() {
    long now = Instant.now().toEpochMilli();
    if (now - lastHealthCheckMs < HEALTH_CACHE_MILLIS) {
      return cachedHealth;
    }
    boolean healthy = probeChromaHeartbeat();
    cachedHealth = healthy;
    lastHealthCheckMs = now;
    return healthy;
  }

  private boolean probeChromaHeartbeat() {
    try {
      HttpRequest request =
          HttpRequest.newBuilder()
              .uri(URI.create(chromaBaseUrl + "/api/v1/heartbeat"))
              .timeout(Duration.ofSeconds(2))
              .GET()
              .build();
      HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
      return response.statusCode() >= 200 && response.statusCode() < 300;
    } catch (Exception ex) {
      return false;
    }
  }

  public RagQueryResult query(UUID userId, String prompt, int topK, boolean useMcp) {
    boolean chromaUp = isChromaHealthy();
    int safeTopK = Math.min(10, Math.max(1, topK));

    List<DocumentRecord> userDocs = documentRepository.findByOwner(userId);
    List<RagCitation> ranked =
        chromaUp ? queryChromaOrFallback(userId, prompt, safeTopK, userDocs) : rankFromPostgres(prompt, safeTopK, userDocs);

    String engine = chromaUp ? "chromadb+postgresql" : "postgresql-fallback";
    McpWorkspaceContext mcpContext = null;
    if (useMcp) {
      QuotaStatus quota = documentRepository.getQuota(userId);
      mcpContext =
          new McpWorkspaceContext(quota.usedDocuments(), quota.maxDocuments(), quota.usedBytes());
    }

    String answer;
    if (ranked.isEmpty()) {
      answer =
          "No uploaded PDF documents were found in your Centralis workspace to ground the answer for: \""
              + prompt
              + "\".";
    } else {
      String sources =
          ranked.stream()
              .map(c -> c.title() + " (" + c.fileName() + ")")
              .collect(Collectors.joining(", "));
      String mcpSummary =
          mcpContext != null
              ? " [MCP quota: " + mcpContext.usedDocuments() + "/" + mcpContext.maxDocuments() + " docs]"
              : "";
      answer =
          "Grounded response ("
              + engine
              + ") for \""
              + prompt
              + "\": retrieved "
              + ranked.size()
              + " relevant academic source(s): "
              + sources
              + "."
              + mcpSummary;
    }

    return new RagQueryResult(answer, ranked, chromaUp, useMcp, engine, mcpContext);
  }

  private List<RagCitation> queryChromaOrFallback(
      UUID userId, String prompt, int topK, List<DocumentRecord> userDocs) {
    try {
      String collectionId = resolveCollectionId();
      if (collectionId == null) {
        return rankFromPostgres(prompt, topK, userDocs);
      }
      String payload =
          objectMapper.writeValueAsString(
              Map.of(
                  "query_texts",
                  List.of(prompt),
                  "n_results",
                  topK,
                  "where",
                  Map.of("ownerId", userId.toString())));
      HttpRequest request =
          HttpRequest.newBuilder()
              .uri(URI.create(chromaBaseUrl + "/api/v1/collections/" + collectionId + "/query"))
              .header("Content-Type", "application/json")
              .timeout(Duration.ofSeconds(3))
              .POST(HttpRequest.BodyPublishers.ofString(payload))
              .build();
      HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() >= 200 && response.statusCode() < 300) {
        List<RagCitation> chromaResults = parseChromaCitations(response.body(), userDocs);
        if (!chromaResults.isEmpty()) {
          return chromaResults;
        }
      }
    } catch (Exception ignored) {
      // Fallback to PostgreSQL metadata ranking when Chroma collection has no vectors yet
    }
    return rankFromPostgres(prompt, topK, userDocs);
  }

  private String resolveCollectionId() throws Exception {
    HttpRequest request =
        HttpRequest.newBuilder()
            .uri(URI.create(chromaBaseUrl + "/api/v1/collections/" + COLLECTION_NAME))
            .timeout(Duration.ofSeconds(2))
            .GET()
            .build();
    HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() >= 200 && response.statusCode() < 300) {
      JsonNode root = objectMapper.readTree(response.body());
      if (root.hasNonNull("id")) {
        return root.get("id").asText();
      }
    }
    return null;
  }

  private List<RagCitation> parseChromaCitations(String body, List<DocumentRecord> userDocs)
      throws Exception {
    JsonNode root = objectMapper.readTree(body);
    JsonNode idsNode = root.path("ids");
    if (!idsNode.isArray() || idsNode.isEmpty() || !idsNode.get(0).isArray()) {
      return List.of();
    }
    Map<String, DocumentRecord> byId =
        userDocs.stream().collect(Collectors.toMap(d -> d.id().toString(), d -> d, (a, b) -> a));
    List<RagCitation> citations = new ArrayList<>();
    JsonNode idList = idsNode.get(0);
    JsonNode distances = root.path("distances").isArray() && !root.path("distances").isEmpty()
        ? root.path("distances").get(0)
        : null;
    for (int i = 0; i < idList.size(); i++) {
      String docId = idList.get(i).asText();
      DocumentRecord doc = byId.get(docId);
      if (doc != null) {
        double score =
            distances != null && distances.has(i) ? Math.max(0.0, 1.0 - distances.get(i).asDouble()) : 0.9;
        citations.add(new RagCitation(docId, doc.title(), doc.fileName(), score));
      }
    }
    return citations;
  }

  private static List<RagCitation> rankFromPostgres(
      String prompt, int topK, List<DocumentRecord> userDocs) {
    Set<String> tokens =
        Arrays.stream(prompt.toLowerCase(Locale.ROOT).split("\\W+"))
            .filter(t -> t.length() >= 2)
            .collect(Collectors.toSet());

    return userDocs.stream()
        .map(
            doc ->
                new RagCitation(
                    doc.id().toString(), doc.title(), doc.fileName(), scoreDoc(doc, tokens)))
        .sorted(Comparator.comparingDouble(RagCitation::score).reversed())
        .limit(topK)
        .toList();
  }

  private static double scoreDoc(DocumentRecord doc, Set<String> tokens) {
    if (tokens.isEmpty()) {
      return 0.5;
    }
    String haystack = (doc.title() + " " + doc.fileName()).toLowerCase(Locale.ROOT);
    long matches = tokens.stream().filter(haystack::contains).count();
    return matches == 0 ? 0.1 : (double) matches / tokens.size();
  }
}
