package com.centralis.api.documents;

import java.time.Instant;
import java.util.UUID;

public record DocumentRecord(
    UUID id,
    UUID ownerId,
    UUID subjectId,
    String title,
    String fileName,
    long sizeBytes,
    String status,
    UUID createdBy,
    Instant createdAt,
    UUID updatedBy,
    Instant updatedAt,
    Instant deletedAt) {

  public DocumentRecord(
      UUID id,
      UUID ownerId,
      String title,
      String fileName,
      long sizeBytes,
      String status,
      Instant createdAt) {
    this(id, ownerId, null, title, fileName, sizeBytes, status, ownerId, createdAt, ownerId, createdAt, null);
  }
}
