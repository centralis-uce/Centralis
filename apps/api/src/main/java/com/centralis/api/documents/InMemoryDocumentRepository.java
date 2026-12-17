package com.centralis.api.documents;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

/** Default store (no database) with soft-delete support. */
@Repository
@Profile("!postgres")
public class InMemoryDocumentRepository implements DocumentRepository {

  private final Map<UUID, List<DocumentRecord>> byOwner = new ConcurrentHashMap<>();
  private final long maxDocuments;
  private final long maxBytes;

  public InMemoryDocumentRepository(
      @Value("${app.quota.max-documents}") long maxDocuments,
      @Value("${app.quota.max-bytes}") long maxBytes) {
    this.maxDocuments = maxDocuments;
    this.maxBytes = maxBytes;
  }

  @Override
  public synchronized boolean insertWithinQuota(DocumentRecord document) {
    List<DocumentRecord> owned = byOwner.computeIfAbsent(document.ownerId(), k -> new ArrayList<>());
    List<DocumentRecord> active = owned.stream().filter(d -> d.deletedAt() == null).toList();
    long usedBytes = active.stream().mapToLong(DocumentRecord::sizeBytes).sum();
    if (active.size() + 1 > maxDocuments || usedBytes + document.sizeBytes() > maxBytes) {
      return false;
    }
    owned.add(document);
    return true;
  }

  @Override
  public synchronized List<DocumentRecord> findByOwner(UUID ownerId) {
    return byOwner.getOrDefault(ownerId, List.of()).stream()
        .filter(d -> d.deletedAt() == null && !"DELETED".equals(d.status()))
        .toList();
  }

  @Override
  public synchronized boolean softDelete(UUID ownerId, UUID documentId) {
    List<DocumentRecord> owned = byOwner.get(ownerId);
    if (owned == null) {
      return false;
    }
    for (int i = 0; i < owned.size(); i++) {
      DocumentRecord d = owned.get(i);
      if (d.id().equals(documentId) && d.deletedAt() == null) {
        Instant now = Instant.now();
        owned.set(
            i,
            new DocumentRecord(
                d.id(),
                d.ownerId(),
                d.subjectId(),
                d.title(),
                d.fileName(),
                d.sizeBytes(),
                "DELETED",
                d.createdBy(),
                d.createdAt(),
                ownerId,
                now,
                now));
        return true;
      }
    }
    return false;
  }

  @Override
  public synchronized QuotaStatus getQuota(UUID ownerId) {
    List<DocumentRecord> active = findByOwner(ownerId);
    long usedBytes = active.stream().mapToLong(DocumentRecord::sizeBytes).sum();
    return new QuotaStatus(maxDocuments, active.size(), maxBytes, usedBytes);
  }
}
