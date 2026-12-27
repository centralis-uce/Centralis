package com.centralis.api.documents;

import com.centralis.api.activity.ActivityLogService;
import com.centralis.api.auth.BearerAuth;
import io.swagger.v3.oas.annotations.Parameter;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

  private static final String AUTH = "Authorization";

  private final DocumentService documentService;
  private final BearerAuth bearerAuth;

  private final QuotaCache quotaCache;
  private final ActivityLogService activity;

  public DocumentController(
      DocumentService documentService,
      BearerAuth bearerAuth,
      QuotaCache quotaCache,
      ActivityLogService activity) {
    this.quotaCache = quotaCache;
    this.activity = activity;
    this.documentService = documentService;
    this.bearerAuth = bearerAuth;
  }

  @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  @ResponseStatus(HttpStatus.CREATED)
  public DocumentResponse upload(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization,
      @RequestParam("file") MultipartFile file,
      @RequestParam(value = "title", required = false) String title,
      @RequestParam(value = "subjectId", required = false) UUID subjectId) {
    var userId = bearerAuth.requireUserId(authorization);
    var saved = DocumentResponse.from(documentService.upload(userId, file, title, subjectId));
    quotaCache.evict(userId);
    activity.record(userId, "DOCUMENT_UPLOADED", saved.id());
    return saved;
  }

  @GetMapping
  public List<DocumentResponse> list(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization,
      @RequestParam(value = "q", required = false) String query,
      @RequestParam(value = "status", required = false) String status,
      @RequestParam(value = "subjectId", required = false) UUID subjectId,
      @RequestParam(value = "page", defaultValue = "0") int page,
      @RequestParam(value = "size", defaultValue = "20") int size) {
    var userId = bearerAuth.requireUserId(authorization);
    return documentService.list(userId, query, status, subjectId, page, size).stream()
        .map(DocumentResponse::from)
        .toList();
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void softDelete(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization,
      @PathVariable("id") UUID id) {
    var userId = bearerAuth.requireUserId(authorization);
    documentService.softDelete(userId, id);
    quotaCache.evict(userId);
    activity.record(userId, "DOCUMENT_DELETED", id);
  }

  @GetMapping("/quota")
  public QuotaStatus quota(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization) {
    var userId = bearerAuth.requireUserId(authorization);
    return quotaCache.get(userId, () -> documentService.quota(userId));
  }
}
