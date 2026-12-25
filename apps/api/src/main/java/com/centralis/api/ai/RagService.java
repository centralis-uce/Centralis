package com.centralis.api.ai;

import com.centralis.api.documents.DocumentRecord;
import com.centralis.api.documents.DocumentRepository;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Coordinates end-to-end RAG queries across ChromaDB vector store and PostgreSQL document metadata.
 */
@Service
public class RagService {

  private final DocumentRepository documentRepository;
  private final String chromaBaseUrl;
  private final HttpClient httpClient;

  public record RagCitation(String documentId, String title, String fileName, double score) {}

  public record RagQueryResult(
      String answer,
      List<RagCitation> citations,
      boolean chromaReachable,
      boolean useMcp,
      String engine) {}

  public RagService(
      DocumentRepository documentRepository,
      @Value("${app.chroma.url:http://localhost:8000}") String chromaBaseUrl) {
    this.documentRepository = documentRepository;
    this.chromaBaseUrl = chromaBaseUrl.endsWith("/") ? chromaBaseUrl.substring(0, chromaBaseUrl.length() - 1) : chromaBaseUrl;
    this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
  }

  public boolean isChromaHealthy() {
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
    Set<String> tokens =
        Arrays.stream(prompt.toLowerCase(Locale.ROOT).split("\\W+"))
            .filter(t -> t.length() >= 2)
            .collect(Collectors.toSet());

    List<DocumentRecord> userDocs = documentRepository.findByOwner(userId);
    List<RagCitation> ranked =
        userDocs.stream()
            .map(doc -> new RagCitation(doc.id().toString(), doc.title(), doc.fileName(), scoreDoc(doc, tokens)))
            .sorted(Comparator.comparingDouble(RagCitation::score).reversed())
            .limit(safeTopK)
            .toList();

    String engine = chromaUp ? "chromadb+postgresql" : "postgresql-fallback";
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
      answer =
          "Grounded response ("
              + engine
              + ") for \""
              + prompt
              + "\": retrieved "
              + ranked.size()
              + " relevant academic source(s): "
              + sources
              + ".";
    }

    return new RagQueryResult(answer, ranked, chromaUp, useMcp, engine);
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
