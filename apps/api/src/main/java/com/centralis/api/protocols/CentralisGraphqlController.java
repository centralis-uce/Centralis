package com.centralis.api.protocols;

import com.centralis.api.auth.BearerAuth;
import com.centralis.api.documents.DocumentRecord;
import com.centralis.api.documents.DocumentService;
import com.centralis.api.documents.QuotaStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Controller
public class CentralisGraphqlController {

  private final DocumentService documentService;
  private final BearerAuth bearerAuth;

  public record GraphqlDocument(
      String id,
      String subjectId,
      String title,
      String fileName,
      int sizeBytes,
      String status,
      String createdAt,
      String updatedAt) {}

  public record GraphqlQuota(
      int maxDocuments,
      int usedDocuments,
      int maxBytes,
      int usedBytes) {}

  public CentralisGraphqlController(DocumentService documentService, BearerAuth bearerAuth) {
    this.documentService = documentService;
    this.bearerAuth = bearerAuth;
  }

  @QueryMapping
  public List<GraphqlDocument> documents(
      @Argument String query,
      @Argument String status,
      @Argument Integer page,
      @Argument Integer size) {
    UUID userId = requireCurrentUserId();
    int p = page != null ? page : 0;
    int s = size != null ? size : 20;
    return documentService.list(userId, query, status, null, p, s).stream()
        .map(CentralisGraphqlController::toGraphqlDoc)
        .toList();
  }

  @QueryMapping
  public GraphqlQuota quota() {
    UUID userId = requireCurrentUserId();
    QuotaStatus q = documentService.quota(userId);
    return new GraphqlQuota(
        (int) q.maxDocuments(),
        (int) q.usedDocuments(),
        (int) q.maxBytes(),
        (int) q.usedBytes());
  }

  @MutationMapping
  public boolean softDeleteDocument(@Argument String id) {
    UUID userId = requireCurrentUserId();
    documentService.softDelete(userId, UUID.fromString(id));
    return true;
  }

  private UUID requireCurrentUserId() {
    ServletRequestAttributes attrs =
        (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
    String auth = attrs != null ? attrs.getRequest().getHeader("Authorization") : null;
    return bearerAuth.requireUserId(auth);
  }

  private static GraphqlDocument toGraphqlDoc(DocumentRecord d) {
    return new GraphqlDocument(
        d.id().toString(),
        d.subjectId() != null ? d.subjectId().toString() : "",
        d.title(),
        d.fileName(),
        (int) d.sizeBytes(),
        d.status(),
        d.createdAt().toString(),
        d.updatedAt().toString());
  }
}