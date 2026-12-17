package com.centralis.api.documents;

import com.centralis.api.error.ApiException;
import com.centralis.api.realtime.NotificationBroadcaster;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class DocumentService {

  private static final byte[] PDF_MAGIC = "%PDF-".getBytes(StandardCharsets.US_ASCII);
  private static final int MAX_TITLE_LENGTH = 200;

  private final DocumentRepository repository;
  private final LocalFileStorage storage;
  private final NotificationBroadcaster broadcaster;

  @Autowired
  public DocumentService(
      DocumentRepository repository,
      LocalFileStorage storage,
      NotificationBroadcaster broadcaster) {
    this.repository = repository;
    this.storage = storage;
    this.broadcaster = broadcaster;
  }

  public DocumentService(DocumentRepository repository, LocalFileStorage storage) {
    this(repository, storage, null);
  }

  public DocumentRecord upload(UUID userId, MultipartFile file, String title, UUID subjectId) {
    byte[] content = readPdf(file);
    String fileName = cleanFileName(file.getOriginalFilename());
    UUID id = UUID.randomUUID();
    Instant now = Instant.now();
    DocumentRecord record =
        new DocumentRecord(
            id,
            userId,
            subjectId,
            cleanTitle(title, fileName),
            fileName,
            content.length,
            "UPLOADED",
            userId,
            now,
            userId,
            now,
            null);

    storage.save(userId, id, content);
    boolean stored;
    try {
      stored = repository.insertWithinQuota(record);
    } catch (RuntimeException e) {
      storage.delete(userId, id);
      throw e;
    }
    if (!stored) {
      storage.delete(userId, id);
      throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Storage quota exceeded");
    }
    if (broadcaster != null) {
      broadcaster.broadcast(
          "DOCUMENT_UPLOADED",
          "Uploaded " + record.title(),
          Map.of("documentId", id.toString(), "ownerId", userId.toString()));
    }
    return record;
  }

  public List<DocumentRecord> list(UUID userId, String query, String status, UUID subjectId, int page, int size) {
    int safePage = Math.max(0, page);
    int safeSize = Math.min(100, Math.max(1, size));
    String q = (query == null || query.isBlank()) ? null : query.trim().toLowerCase(Locale.ROOT);
    String st = (status == null || status.isBlank()) ? null : status.trim().toUpperCase(Locale.ROOT);

    return repository.findByOwner(userId).stream()
        .filter(d -> q == null || d.title().toLowerCase(Locale.ROOT).contains(q)
            || d.fileName().toLowerCase(Locale.ROOT).contains(q))
        .filter(d -> st == null || d.status().equalsIgnoreCase(st))
        .filter(d -> subjectId == null || subjectId.equals(d.subjectId()))
        .skip((long) safePage * safeSize)
        .limit(safeSize)
        .toList();
  }

  public void softDelete(UUID userId, UUID documentId) {
    boolean deleted = repository.softDelete(userId, documentId);
    if (!deleted) {
      throw new ApiException(HttpStatus.NOT_FOUND, "Document not found or already deleted");
    }
    if (broadcaster != null) {
      broadcaster.broadcast(
          "DOCUMENT_DELETED",
          "Soft-deleted document " + documentId,
          Map.of("documentId", documentId.toString(), "ownerId", userId.toString()));
    }
  }

  public QuotaStatus quota(UUID userId) {
    return repository.getQuota(userId);
  }

  private byte[] readPdf(MultipartFile file) {
    if (file == null || file.isEmpty()) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "A non-empty PDF file is required");
    }
    byte[] bytes;
    try {
      bytes = file.getBytes();
    } catch (IOException e) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read the uploaded file");
    }
    boolean isPdf =
        bytes.length >= PDF_MAGIC.length
            && Arrays.equals(Arrays.copyOf(bytes, PDF_MAGIC.length), PDF_MAGIC);
    if (!isPdf) {
      throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Only PDF files are accepted");
    }
    return bytes;
  }

  private static String cleanFileName(String original) {
    if (original == null || original.isBlank()) {
      return "document.pdf";
    }
    return original.replaceAll("[\\\\/]+", "_").trim();
  }

  private static String cleanTitle(String title, String fileName) {
    String value = (title == null || title.isBlank()) ? fileName : title.trim();
    return value.length() > MAX_TITLE_LENGTH ? value.substring(0, MAX_TITLE_LENGTH) : value;
  }
}