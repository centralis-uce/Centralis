package com.centralis.api.documents;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

/** PostgreSQL store with atomic quota control, audit trail, and soft delete. */
@Repository
@Profile("postgres")
public class JdbcDocumentRepository implements DocumentRepository {

  private final UserScopedJdbc jdbc;

  public JdbcDocumentRepository(UserScopedJdbc jdbc) {
    this.jdbc = jdbc;
  }

  @Override
  public boolean insertWithinQuota(DocumentRecord doc) {
    return jdbc.execute(
        doc.ownerId(),
        connection -> {
          try (PreparedStatement reserve = connection.prepareStatement(DocumentSql.RESERVE_QUOTA)) {
            reserve.setLong(1, doc.sizeBytes());
            reserve.setObject(2, doc.ownerId());
            reserve.setLong(3, doc.sizeBytes());
            if (reserve.executeUpdate() == 0) {
              return false;
            }
          }
          try (PreparedStatement insert = connection.prepareStatement(DocumentSql.INSERT_DOCUMENT)) {
            insert.setObject(1, doc.id());
            insert.setObject(2, doc.ownerId());
            insert.setObject(3, doc.subjectId());
            insert.setString(4, doc.title());
            insert.setString(5, doc.fileName());
            insert.setLong(6, doc.sizeBytes());
            insert.setString(7, doc.status());
            insert.setObject(8, doc.createdBy() != null ? doc.createdBy() : doc.ownerId());
            insert.setTimestamp(9, Timestamp.from(doc.createdAt()));
            insert.setObject(10, doc.updatedBy() != null ? doc.updatedBy() : doc.ownerId());
            insert.setTimestamp(11, Timestamp.from(doc.updatedAt() != null ? doc.updatedAt() : doc.createdAt()));
            insert.executeUpdate();
          }
          return true;
        });
  }

  @Override
  public List<DocumentRecord> findByOwner(UUID ownerId) {
    return jdbc.execute(
        ownerId,
        connection -> {
          try (PreparedStatement select = connection.prepareStatement(DocumentSql.SELECT_DOCUMENTS)) {
            select.setObject(1, ownerId);
            try (ResultSet rs = select.executeQuery()) {
              List<DocumentRecord> documents = new ArrayList<>();
              while (rs.next()) {
                documents.add(map(rs));
              }
              return documents;
            }
          }
        });
  }

  @Override
  public boolean softDelete(UUID ownerId, UUID documentId) {
    return jdbc.execute(
        ownerId,
        connection -> {
          long freedBytes;
          try (PreparedStatement del = connection.prepareStatement(DocumentSql.SOFT_DELETE_DOCUMENT)) {
            del.setObject(1, ownerId);
            del.setObject(2, documentId);
            del.setObject(3, ownerId);
            try (ResultSet rs = del.executeQuery()) {
              if (!rs.next()) {
                return false;
              }
              freedBytes = rs.getLong("size_bytes");
            }
          }
          try (PreparedStatement release = connection.prepareStatement(DocumentSql.RELEASE_QUOTA)) {
            release.setLong(1, freedBytes);
            release.setObject(2, ownerId);
            release.executeUpdate();
          }
          return true;
        });
  }

  @Override
  public QuotaStatus getQuota(UUID ownerId) {
    return jdbc.execute(
        ownerId,
        connection -> {
          try (PreparedStatement select = connection.prepareStatement(DocumentSql.SELECT_QUOTA)) {
            select.setObject(1, ownerId);
            try (ResultSet rs = select.executeQuery()) {
              if (!rs.next()) {
                return new QuotaStatus(0, 0, 0, 0);
              }
              return new QuotaStatus(rs.getLong(1), rs.getLong(2), rs.getLong(3), rs.getLong(4));
            }
          }
        });
  }

  private static DocumentRecord map(ResultSet rs) throws SQLException {
    Timestamp updatedAt = rs.getTimestamp("updated_at");
    Timestamp deletedAt = rs.getTimestamp("deleted_at");
    return new DocumentRecord(
        rs.getObject("id", UUID.class),
        rs.getObject("owner_id", UUID.class),
        rs.getObject("subject_id", UUID.class),
        rs.getString("title"),
        rs.getString("file_name"),
        rs.getLong("size_bytes"),
        rs.getString("status"),
        rs.getObject("created_by", UUID.class),
        rs.getTimestamp("created_at").toInstant(),
        rs.getObject("updated_by", UUID.class),
        updatedAt != null ? updatedAt.toInstant() : rs.getTimestamp("created_at").toInstant(),
        deletedAt != null ? deletedAt.toInstant() : null);
  }
}
