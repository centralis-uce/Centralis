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
import java.text.Normalizer;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Coordinates end-to-end RAG queries across ChromaDB (v2 + v1 APIs) and PostgreSQL document
 * metadata, with cached ChromaDB health probes, Apache PDFBox text extraction, chunked indexing,
 * and optional MCP workspace quota context.
 */
@Service
public class RagService {

  private static final long HEALTH_CACHE_MILLIS = 10_000L;
  private static final String COLLECTION_NAME = "centralis_documents";
  private static final String V2_BASE = "/api/v2/tenants/default_tenant/databases/default_database";
  private static final int EMBEDDING_DIM = 64;
  private static final int CHUNK_SIZE = 600;
  private static final int CHUNK_OVERLAP = 100;
  private static final int MAX_CHUNKS_PER_DOC = 40;
  private static final int EXCERPT_MAX_CHARS = 450;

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

  private record RankedResult(List<RagCitation> citations, String topExcerpt) {}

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
    Map<String, List<String>> docChunks = extractChunksForDocs(userId, userDocs);

    RankedResult rankedResult =
        chromaUp
            ? queryChromaOrFallback(userId, prompt, safeTopK, userDocs, docChunks)
            : rankFromLocal(prompt, safeTopK, userDocs, docChunks);
    List<RagCitation> ranked = rankedResult.citations();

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
      String excerpt =
          rankedResult.topExcerpt() != null && !rankedResult.topExcerpt().isBlank()
              ? rankedResult.topExcerpt()
              : selectBestLocalExcerpt(prompt, ranked.get(0).documentId(), userDocs, docChunks);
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

  private RankedResult queryChromaOrFallback(
      UUID userId,
      String prompt,
      int topK,
      List<DocumentRecord> userDocs,
      Map<String, List<String>> docChunks) {
    if (userDocs.isEmpty()) {
      return new RankedResult(List.of(), "");
    }
    try {
      String collectionsBase =
          "/api/v2".equals(cachedApiPrefix)
              ? chromaBaseUrl + V2_BASE + "/collections"
              : chromaBaseUrl + "/api/v1/collections";
      String collectionId = resolveOrCreateCollection(collectionsBase);
      if (collectionId == null) {
        return rankFromLocal(prompt, topK, userDocs, docChunks);
      }

      int totalChunks = upsertDocumentChunks(collectionsBase, collectionId, userId, userDocs, docChunks);
      if (totalChunks == 0) {
        return rankFromLocal(prompt, topK, userDocs, docChunks);
      }

      int nResults = Math.min(totalChunks, Math.max(topK * 4, userDocs.size() * 3));
      String queryPayload =
          objectMapper.writeValueAsString(
              Map.of(
                  "query_embeddings",
                  List.of(embedText(prompt)),
                  "n_results",
                  nResults,
                  "where",
                  Map.of("ownerId", userId.toString()),
                  "include",
                  List.of("documents", "metadatas", "distances")));
      HttpRequest request =
          HttpRequest.newBuilder()
              .uri(URI.create(collectionsBase + "/" + collectionId + "/query"))
              .header("Content-Type", "application/json")
              .timeout(Duration.ofSeconds(4))
              .POST(HttpRequest.BodyPublishers.ofString(queryPayload))
              .build();
      HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() >= 200 && response.statusCode() < 300) {
        RankedResult chromaResults = parseChromaResults(response.body(), prompt, topK, userDocs);
        if (!chromaResults.citations().isEmpty()) {
          return chromaResults;
        }
      }
    } catch (Exception ignored) {
      // Fall back to local/PostgreSQL ranking if ChromaDB query fails
    }
    return rankFromLocal(prompt, topK, userDocs, docChunks);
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

  private int upsertDocumentChunks(
      String collectionsBase,
      String collectionId,
      UUID userId,
      List<DocumentRecord> userDocs,
      Map<String, List<String>> docChunks)
      throws Exception {
    List<String> ids = new ArrayList<>();
    List<List<Double>> embeddings = new ArrayList<>();
    List<String> documents = new ArrayList<>();
    List<Map<String, String>> metadatas = new ArrayList<>();

    for (DocumentRecord doc : userDocs) {
      String docId = doc.id().toString();
      List<String> chunks = docChunks.getOrDefault(docId, List.of());
      if (chunks.isEmpty()) {
        chunks = List.of(doc.title() + " (" + doc.fileName() + ")");
      }
      for (int i = 0; i < chunks.size(); i++) {
        String chunkText = chunks.get(i);
        String textForEmbedding = doc.title() + " " + doc.fileName() + " " + chunkText;
        ids.add(docId + "#chunk-" + i);
        embeddings.add(embedText(textForEmbedding));
        documents.add(chunkText);
        metadatas.add(
            Map.of(
                "ownerId", userId.toString(),
                "documentId", docId,
                "title", doc.title(),
                "fileName", doc.fileName(),
                "chunkIndex", String.valueOf(i)));
      }
    }

    if (ids.isEmpty()) {
      return 0;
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
            .timeout(Duration.ofSeconds(5))
            .POST(HttpRequest.BodyPublishers.ofString(payload))
            .build();
    httpClient.send(upsertReq, HttpResponse.BodyHandlers.ofString());
    return ids.size();
  }

  private RankedResult parseChromaResults(
      String body, String prompt, int topK, List<DocumentRecord> userDocs) throws Exception {
    JsonNode root = objectMapper.readTree(body);
    JsonNode idsNode = root.path("ids");
    if (!idsNode.isArray() || idsNode.isEmpty() || !idsNode.get(0).isArray()) {
      return new RankedResult(List.of(), "");
    }

    Map<String, DocumentRecord> byId =
        userDocs.stream().collect(Collectors.toMap(d -> d.id().toString(), d -> d, (a, b) -> a));
    Set<String> promptTokens = tokenize(prompt);

    JsonNode idList = idsNode.get(0);
    JsonNode distances =
        root.path("distances").isArray() && !root.path("distances").isEmpty()
            ? root.path("distances").get(0)
            : null;
    JsonNode docsNode =
        root.path("documents").isArray() && !root.path("documents").isEmpty()
            ? root.path("documents").get(0)
            : null;
    JsonNode metasNode =
        root.path("metadatas").isArray() && !root.path("metadatas").isEmpty()
            ? root.path("metadatas").get(0)
            : null;

    Map<String, RagCitation> bestByDoc = new LinkedHashMap<>();
    Map<String, String> bestExcerptByDoc = new HashMap<>();

    for (int i = 0; i < idList.size(); i++) {
      String rawId = idList.get(i).asText();
      String docId = resolveDocId(rawId, metasNode, i);
      DocumentRecord doc = byId.get(docId);
      if (doc == null) {
        continue;
      }

      String chunkText =
          docsNode != null && docsNode.has(i) && !docsNode.get(i).isNull()
              ? docsNode.get(i).asText("")
              : "";
      double distance =
          distances != null && distances.has(i) && distances.get(i).isNumber()
              ? Math.max(0.0, distances.get(i).asDouble())
              : 0.5;

      double vectorScore = 1.0 / (1.0 + distance);
      double lexicalScore = computeLexicalScore(doc.title() + " " + doc.fileName() + " " + chunkText, promptTokens);
      double combinedScore =
          lexicalScore > 0.0
              ? Math.min(1.0, 0.4 * vectorScore + 0.6 * lexicalScore)
              : Math.min(1.0, 0.6 * vectorScore);

      RagCitation existing = bestByDoc.get(docId);
      if (existing == null || combinedScore > existing.score()) {
        bestByDoc.put(docId, new RagCitation(docId, doc.title(), doc.fileName(), combinedScore));
        if (!chunkText.isBlank()) {
          bestExcerptByDoc.put(docId, trimExcerpt(chunkText));
        }
      }
    }

    List<RagCitation> sorted =
        bestByDoc.values().stream()
            .sorted(Comparator.comparingDouble(RagCitation::score).reversed())
            .limit(topK)
            .toList();
    String topExcerpt = sorted.isEmpty() ? "" : bestExcerptByDoc.getOrDefault(sorted.get(0).documentId(), "");
    return new RankedResult(sorted, topExcerpt);
  }

  private static String resolveDocId(String rawId, JsonNode metasNode, int index) {
    if (metasNode != null && metasNode.has(index) && metasNode.get(index).hasNonNull("documentId")) {
      return metasNode.get(index).get("documentId").asText();
    }
    int hashIdx = rawId.indexOf("#chunk-");
    return hashIdx > 0 ? rawId.substring(0, hashIdx) : rawId;
  }

  private Map<String, List<String>> extractChunksForDocs(
      UUID userId, List<DocumentRecord> userDocs) {
    Map<String, List<String>> result = new HashMap<>();
    for (DocumentRecord doc : userDocs) {
      String text = extractPdfText(userId, doc);
      result.put(doc.id().toString(), chunkText(text));
    }
    return result;
  }

  private String extractPdfText(UUID userId, DocumentRecord doc) {
    if (fileStorage != null) {
      try {
        byte[] raw = fileStorage.read(userId, doc.id());
        if (raw.length > 0) {
          try (PDDocument pdf = Loader.loadPDF(raw)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String extracted = normalizeWhitespace(stripper.getText(pdf));
            if (!extracted.isBlank()) {
              return extracted;
            }
          } catch (Exception ignored) {
            // Non-PDF or minimal stub payload in unit tests: extract only readable non-header text
            String fallbackText = sanitizeNonPdfFallback(raw);
            if (!fallbackText.isBlank()) {
              return fallbackText;
            }
          }
        }
      } catch (Exception ignored) {
        // Fall through to metadata summary
      }
    }
    return doc.title() + " (" + doc.fileName() + ", " + doc.sizeBytes() + " bytes)";
  }

  private static String sanitizeNonPdfFallback(byte[] raw) {
    String decoded = new String(raw, StandardCharsets.UTF_8);
    if (decoded.startsWith("%PDF-")) {
      // Strip raw PDF header lines (e.g. "%PDF-1.4") while preserving simple comment stubs
      String withoutHeader = decoded.replaceFirst("^%PDF-[0-9.]+\\s*", "").replace("%", " ");
      String cleaned = normalizeWhitespace(withoutHeader.replaceAll("[^\\p{Print}\\s]", " "));
      return cleaned.length() > 3 ? cleaned : "";
    }
    return normalizeWhitespace(decoded.replaceAll("[^\\p{Print}\\s]", " "));
  }

  private static String normalizeWhitespace(String input) {
    return input == null ? "" : input.replaceAll("\\s+", " ").trim();
  }

  private static List<String> chunkText(String text) {
    if (text == null || text.isBlank()) {
      return List.of();
    }
    if (text.length() <= CHUNK_SIZE) {
      return List.of(text);
    }
    List<String> chunks = new ArrayList<>();
    int start = 0;
    while (start < text.length() && chunks.size() < MAX_CHUNKS_PER_DOC) {
      int end = Math.min(text.length(), start + CHUNK_SIZE);
      if (end < text.length()) {
        int lastSpace = text.lastIndexOf(' ', end);
        if (lastSpace > start + CHUNK_SIZE / 2) {
          end = lastSpace;
        }
      }
      String piece = text.substring(start, end).trim();
      if (!piece.isEmpty()) {
        chunks.add(piece);
      }
      if (end >= text.length()) {
        break;
      }
      start = Math.max(start + 1, end - CHUNK_OVERLAP);
    }
    return chunks;
  }

  private static String trimExcerpt(String text) {
    String normalized = normalizeWhitespace(text);
    if (normalized.length() <= EXCERPT_MAX_CHARS) {
      return normalized;
    }
    int cut = normalized.lastIndexOf(' ', EXCERPT_MAX_CHARS);
    if (cut < EXCERPT_MAX_CHARS / 2) {
      cut = EXCERPT_MAX_CHARS;
    }
    return normalized.substring(0, cut) + "...";
  }

  private static String selectBestLocalExcerpt(
      String prompt,
      String docId,
      List<DocumentRecord> userDocs,
      Map<String, List<String>> docChunks) {
    Set<String> tokens = tokenize(prompt);
    List<String> chunks = docChunks.getOrDefault(docId, List.of());
    if (!chunks.isEmpty()) {
      String best =
          chunks.stream()
              .max(Comparator.comparingDouble(c -> computeLexicalScore(c, tokens)))
              .orElse(chunks.get(0));
      return trimExcerpt(best);
    }
    return userDocs.stream()
        .filter(d -> d.id().toString().equals(docId))
        .findFirst()
        .map(d -> d.title() + " (" + d.sizeBytes() + " bytes, status: " + d.status() + ")")
        .orElse("Document metadata indexed.");
  }

  private static List<Double> embedText(String text) {
    double[] vec = new double[EMBEDDING_DIM];
    for (String token : tokenizeAll(text)) {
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

  private static RankedResult rankFromLocal(
      String prompt,
      int topK,
      List<DocumentRecord> userDocs,
      Map<String, List<String>> docChunks) {
    Set<String> tokens = tokenize(prompt);
    List<RagCitation> ranked =
        userDocs.stream()
            .map(
                doc -> {
                  String combinedText =
                      doc.title()
                          + " "
                          + doc.fileName()
                          + " "
                          + String.join(" ", docChunks.getOrDefault(doc.id().toString(), List.of()));
                  double score = computeLexicalScore(combinedText, tokens);
                  if (score == 0.0) {
                    score = 0.1;
                  }
                  return new RagCitation(doc.id().toString(), doc.title(), doc.fileName(), score);
                })
            .sorted(Comparator.comparingDouble(RagCitation::score).reversed())
            .limit(topK)
            .toList();
    String topExcerpt =
        ranked.isEmpty()
            ? ""
            : selectBestLocalExcerpt(prompt, ranked.get(0).documentId(), userDocs, docChunks);
    return new RankedResult(ranked, topExcerpt);
  }

  private static double computeLexicalScore(String text, Set<String> promptTokens) {
    if (promptTokens.isEmpty()) {
      return 0.5;
    }
    String normalizedHaystack = stripAccents(text).toLowerCase(Locale.ROOT);
    long matches = promptTokens.stream().filter(normalizedHaystack::contains).count();
    return (double) matches / promptTokens.size();
  }

  private static Set<String> tokenize(String text) {
    return tokenizeAll(text).stream().collect(Collectors.toSet());
  }

  private static List<String> tokenizeAll(String text) {
    if (text == null || text.isBlank()) {
      return List.of();
    }
    String normalized = stripAccents(text).toLowerCase(Locale.ROOT);
    return Arrays.stream(normalized.split("[^a-z0-9]+"))
        .filter(t -> t.length() >= 2)
        .toList();
  }

  private static String stripAccents(String input) {
    return Normalizer.normalize(input, Normalizer.Form.NFD).replaceAll("\\p{M}+", "");
  }
}
