package com.centralis.api.ai;

import com.centralis.api.documents.DocumentRecord;
import com.centralis.api.documents.DocumentRepository;
import com.centralis.api.documents.LocalFileStorage;
import com.centralis.api.documents.QuotaStatus;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Coordinates end-to-end RAG queries across ChromaDB (v2 + v1 APIs) and PostgreSQL document metadata,
 * with cached ChromaDB health probes, PDF excerpt extraction, and optional MCP workspace quota context.
 */
@Service
public class RagService {

  private static final long HEALTH_CACHE_MILLIS = 10_000L;
  private static final String COLLECTION_NAME = "centralis_documents";
  private static final String V2_BASE = "/api/v2/tenants/default_tenant/databases/default_database";
  private static final int EMBEDDING_DIM = 64;

  private final DocumentRepository documentRepository;
  private final LocalFileStorage fileStorage;
  private final String chromaBaseUrl;
  private final HttpClient httpClient;
  private final ObjectMapper objectMapper = new ObjectMapper();

  private volatile long lastHealthCheckMs = 0L;
  private volatile boolean cachedHealth = false;
  private volatile String cachedApiPrefix = "/api/v2";

  public record RagCitation(String documentId, String title, String fileName, double score) {}

  public record McpWorkspaceContext(long usedDocuments, long maxDocuments, long usedBytes) {}

  public record RagQueryResult(
      String answer,
      List<RagCitation> citations,
      boolean chromaReachable,
      boolean useMcp,
      String engine,
      McpWorkspaceContext mcpContext) {}

  @Autowired
  public RagService(
      DocumentRepository documentRepository,
      LocalFileStorage fileStorage,
      @Value("${app.chroma.url:http://localhost:8000}") String chromaBaseUrl) {
    this.documentRepository = documentRepository;
    this.fileStorage = fileStorage;
    this.chromaBaseUrl =
        chromaBaseUrl.endsWith("/")
            ? chromaBaseUrl.substring(0, chromaBaseUrl.length() - 1)
            : chromaBaseUrl;
    this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
  }

  public RagService(DocumentRepository documentRepository, String chromaBaseUrl) {
    this(documentRepository, null, chromaBaseUrl);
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
    if (pingEndpoint("/api/v2/heartbeat")) {
      cachedApiPrefix = "/api/v2";
      return true;
    }
    if (pingEndpoint("/api/v1/heartbeat")) {
      cachedApiPrefix = "/api/v1";
      return true;
    }
    return false;
  }

  private boolean pingEndpoint(String path) {
    try {
      HttpRequest request =
          HttpRequest.newBuilder()
              .uri(URI.create(chromaBaseUrl + path))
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
        chromaUp
            ? queryChromaOrFallback(userId, prompt, safeTopK, userDocs)
            : rankFromPostgres(prompt, safeTopK, userDocs);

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
      String excerpt = extractTopExcerpt(userId, ranked.get(0).documentId(), userDocs);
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
              + " source(s) ["
              + sources
              + "]. Key context: "
              + excerpt
              + mcpSummary;
    }

    return new RagQueryResult(answer, ranked, chromaUp, useMcp, engine, mcpContext);
  }

  private List<RagCitation> queryChromaOrFallback(
      UUID userId, String prompt, int topK, List<DocumentRecord> userDocs) {
    if (userDocs.isEmpty()) {
      return List.of();
    }
    try {
      String collectionsBase =
          "/api/v2".equals(cachedApiPrefix)
              ? chromaBaseUrl + V2_BASE + "/collections"
              : chromaBaseUrl + "/api/v1/collections";
      String collectionId = resolveOrCreateCollection(collectionsBase);
      if (collectionId == null) {
        return rankFromPostgres(prompt, topK, userDocs);
      }

      upsertDocuments(collectionsBase, collectionId, userId, userDocs);

      String queryPayload =
          objectMapper.writeValueAsString(
              Map.of(
                  "query_embeddings",
                  List.of(embedText(prompt)),
                  "n_results",
                  Math.min(topK, userDocs.size()),
                  "where",
                  Map.of("ownerId", userId.toString())));
      HttpRequest request =
          HttpRequest.newBuilder()
              .uri(URI.create(collectionsBase + "/" + collectionId + "/query"))
              .header("Content-Type", "application/json")
              .timeout(Duration.ofSeconds(3))
              .POST(HttpRequest.BodyPublishers.ofString(queryPayload))
              .build();
      HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() >= 200 && response.statusCode() < 300) {
        List<RagCitation> chromaResults = parseChromaCitations(response.body(), userDocs);
        if (!chromaResults.isEmpty()) {
          return chromaResults;
        }
      }
    } catch (Exception ignored) {
      // Fallback to PostgreSQL metadata ranking if Chroma collection query fails
    }
    return rankFromPostgres(prompt, topK, userDocs);
  }

  private String resolveOrCreateCollection(String collectionsBase) throws Exception {
    HttpRequest getReq =
        HttpRequest.newBuilder()
            .uri(URI.create(collectionsBase + "/" + COLLECTION_NAME))
            .timeout(Duration.ofSeconds(2))
            .GET()
            .build();
    HttpResponse<String> getRes = httpClient.send(getReq, HttpResponse.BodyHandlers.ofString());
    if (getRes.statusCode() >= 200 && getRes.statusCode() < 300) {
      JsonNode root = objectMapper.readTree(getRes.body());
      if (root.hasNonNull("id")) {
        return root.get("id").asText();
      }
    }

    String createBody =
        objectMapper.writeValueAsString(Map.of("name", COLLECTION_NAME, "get_or_create", true));
    HttpRequest createReq =
        HttpRequest.newBuilder()
            .uri(URI.create(collectionsBase))
            .header("Content-Type", "application/json")
            .timeout(Duration.ofSeconds(2))
            .POST(HttpRequest.BodyPublishers.ofString(createBody))
            .build();
    HttpResponse<String> createRes =
        httpClient.send(createReq, HttpResponse.BodyHandlers.ofString());
    if (createRes.statusCode() >= 200 && createRes.statusCode() < 300) {
      JsonNode root = objectMapper.readTree(createRes.body());
      if (root.hasNonNull("id")) {
        return root.get("id").asText();
      }
    }
    return null;
  }

  private void upsertDocuments(
      String collectionsBase, String collectionId, UUID userId, List<DocumentRecord> userDocs)
      throws Exception {
    List<String> ids = new ArrayList<>();
    List<List<Double>> embeddings = new ArrayList<>();
    List<String> documents = new ArrayList<>();
    List<Map<String, String>> metadatas = new ArrayList<>();

    for (DocumentRecord doc : userDocs) {
      String content = extractTopExcerpt(userId, doc.id().toString(), userDocs);
      String fullText = doc.title() + " " + doc.fileName() + " " + content;
      ids.add(doc.id().toString());
      embeddings.add(embedText(fullText));
      documents.add(fullText);
      metadatas.add(
          Map.of(
              "ownerId",
              userId.toString(),
              "title",
              doc.title(),
              "fileName",
              doc.fileName()));
    }

    String payload =
        objectMapper.writeValueAsString(
            Map.of(
                "ids", ids,
                "embeddings", embeddings,
                "documents", documents,
                "metadatas", metadatas));
    HttpRequest upsertReq =
        HttpRequest.newBuilder()
            .uri(URI.create(collectionsBase + "/" + collectionId + "/upsert"))
            .header("Content-Type", "application/json")
            .timeout(Duration.ofSeconds(3))
            .POST(HttpRequest.BodyPublishers.ofString(payload))
            .build();
    httpClient.send(upsertReq, HttpResponse.BodyHandlers.ofString());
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
    JsonNode distances =
        root.path("distances").isArray() && !root.path("distances").isEmpty()
            ? root.path("distances").get(0)
            : null;
    for (int i = 0; i < idList.size(); i++) {
      String docId = idList.get(i).asText();
      DocumentRecord doc = byId.get(docId);
      if (doc != null) {
        double score =
            distances != null && distances.has(i)
                ? Math.max(0.0, Math.min(1.0, 1.0 - distances.get(i).asDouble()))
                : 0.9;
        citations.add(new RagCitation(docId, doc.title(), doc.fileName(), score));
      }
    }
    return citations;
  }

  private String extractTopExcerpt(UUID userId, String docId, List<DocumentRecord> userDocs) {
    if (fileStorage != null) {
      try {
        byte[] raw = fileStorage.read(userId, UUID.fromString(docId));
        if (raw.length > 0) {
          String text =
              new String(raw, StandardCharsets.UTF_8)
                  .replaceAll("[^\\p{Print}\\s]", " ")
                  .replaceAll("\\s+", " ")
                  .trim();
          if (text.length() > 240) {
            return text.substring(0, 240) + "...";
          }
          if (!text.isEmpty()) {
            return text;
          }
        }
      } catch (Exception ignored) {
        // Fall through to metadata summary
      }
    }
    return userDocs.stream()
        .filter(d -> d.id().toString().equals(docId))
        .findFirst()
        .map(d -> d.title() + " (" + d.sizeBytes() + " bytes, status: " + d.status() + ")")
        .orElse("Document metadata indexed.");
  }

  private static List<Double> embedText(String text) {
    double[] vec = new double[EMBEDDING_DIM];
    String[] tokens = text.toLowerCase(Locale.ROOT).split("\\W+");
    for (String token : tokens) {
      if (token.length() < 2) {
        continue;
      }
      int bucket = Math.floorMod(token.hashCode(), EMBEDDING_DIM);
      vec[bucket] += 1.0;
    }
    double norm = 0.0;
    for (double v : vec) {
      norm += v * v;
    }
    norm = Math.sqrt(norm);
    List<Double> result = new ArrayList<>(EMBEDDING_DIM);
    for (int i = 0; i < EMBEDDING_DIM; i++) {
      result.add(norm > 0.0 ? vec[i] / norm : (i == 0 ? 1.0 : 0.0));
    }
    return result;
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
