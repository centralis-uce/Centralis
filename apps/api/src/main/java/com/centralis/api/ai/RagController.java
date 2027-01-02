package com.centralis.api.ai;

import com.centralis.api.auth.BearerAuth;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Exposes semantic RAG query endpoints backed by ChromaDB and PostgreSQL. */
@RestController
@RequestMapping("/api/v1/ai")
public class RagController {

  private final RagService ragService;
  private final BearerAuth bearerAuth;

  public record RagQueryRequest(
      @NotBlank(message = "prompt must not be blank")
          @Size(max = 2000, message = "prompt must not exceed 2000 characters")
          String prompt,
      Integer topK,
      Boolean useMcp) {}

  public RagController(RagService ragService, BearerAuth bearerAuth) {
    this.ragService = ragService;
    this.bearerAuth = bearerAuth;
  }

  @PostMapping("/rag-query")
  @Operation(summary = "Execute semantic RAG query against user documents and ChromaDB")
  public RagService.RagQueryResult ragQuery(
      @Parameter(hidden = true)
          @RequestHeader(value = "Authorization", required = false)
          String authorization,
      @Valid @RequestBody RagQueryRequest request) {
    var userId = bearerAuth.requireUserId(authorization);
    int topK = request.topK() != null ? request.topK() : 3;
    boolean useMcp = request.useMcp() == null || request.useMcp();
    return ragService.query(userId, request.prompt(), topK, useMcp);
  }

  @GetMapping("/health")
  @Operation(summary = "Check ChromaDB connectivity for RAG indexing (authenticated)")
  public Map<String, Object> chromaHealth(
      @Parameter(hidden = true)
          @RequestHeader(value = "Authorization", required = false)
          String authorization) {
    bearerAuth.requireUserId(authorization);
    boolean up = ragService.isChromaHealthy();
    return Map.of("chromaReachable", up, "status", up ? "UP" : "DEGRADED");
  }
}
