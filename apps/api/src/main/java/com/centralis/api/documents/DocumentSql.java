package com.centralis.api.documents;

/** SQL used by JdbcDocumentRepository with audit columns and soft-delete support. */
final class DocumentSql {

  static final String RESERVE_QUOTA =
      "UPDATE quotas SET used_documents = used_documents + 1, used_bytes = used_bytes + ?, "
          + "updated_at = now() WHERE user_id = ? AND used_documents + 1 <= max_documents "
          + "AND used_bytes + ? <= max_bytes";

  static final String RELEASE_QUOTA =
      "UPDATE quotas SET used_documents = GREATEST(0, used_documents - 1), "
          + "used_bytes = GREATEST(0, used_bytes - ?), updated_at = now() WHERE user_id = ?";

  static final String INSERT_DOCUMENT =
      "INSERT INTO documents (id, owner_id, subject_id, title, file_name, size_bytes, status, "
          + "created_by, created_at, updated_by, updated_at) "
          + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

  static final String SELECT_DOCUMENTS =
      "SELECT id, owner_id, subject_id, title, file_name, size_bytes, status, "
          + "created_by, created_at, updated_by, updated_at, deleted_at "
          + "FROM documents WHERE owner_id = ? AND deleted_at IS NULL AND status <> 'DELETED' "
          + "ORDER BY created_at DESC";

  static final String SOFT_DELETE_DOCUMENT =
      "UPDATE documents SET status = 'DELETED', deleted_at = now(), updated_by = ?, updated_at = now() "
          + "WHERE id = ? AND owner_id = ? AND deleted_at IS NULL RETURNING size_bytes";

  static final String SELECT_QUOTA =
      "SELECT max_documents, used_documents, max_bytes, used_bytes FROM quotas WHERE user_id = ?";

  private DocumentSql() {}
}
