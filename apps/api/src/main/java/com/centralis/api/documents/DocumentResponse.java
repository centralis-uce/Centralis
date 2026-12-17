package com.centralis.api.documents;

import java.time.Instant;
import java.util.UUID;

public record DocumentResponse(
    UUID id,
    UUID subjectId,
    String title,
    String fileName,
    long sizeBytes,
    String status,
    UUID createdBy,
    Instant createdAt,
    UUID updatedBy,
    Instant updatedAt) {

  public static DocumentResponse from(DocumentRecord record) {
    return new DocumentResponse(
        record.id(),
        record.subjectId(),
        record.title(),
        record.fileName(),
        record.sizeBytes(),
        record.status(),
        record.createdBy(),
        record.createdAt(),
        record.updatedBy(),
        record.updatedAt());
  }
}
