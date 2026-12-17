package com.centralis.api.subjects;

import com.centralis.api.auth.BearerAuth;
import com.centralis.api.documents.UserScopedJdbc;
import com.centralis.api.error.ApiException;
import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/subjects")
public class SubjectController {

  private static final String AUTH = "Authorization";

  private final BearerAuth bearerAuth;
  private final UserScopedJdbc jdbc;

  public record SubjectRequest(
      @NotBlank @Size(max = 120) String name,
      @Size(max = 30) String code) {}

  public record SubjectResponse(
      UUID id,
      String name,
      String code,
      String status,
      UUID createdBy,
      Instant createdAt,
      UUID updatedBy,
      Instant updatedAt) {}

  public SubjectController(BearerAuth bearerAuth, @Autowired(required = false) UserScopedJdbc jdbc) {
    this.bearerAuth = bearerAuth;
    this.jdbc = jdbc;
  }

  @GetMapping
  public List<SubjectResponse> list(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization) {
    UUID userId = bearerAuth.requireUserId(authorization);
    if (jdbc == null) {
      return List.of();
    }
    return jdbc.execute(
        userId,
        conn -> {
          String sql =
              "SELECT id, name, code, status, created_by, created_at, updated_by, updated_at "
                  + "FROM subjects WHERE owner_id = ? AND deleted_at IS NULL ORDER BY name ASC";
          try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setObject(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
              List<SubjectResponse> out = new ArrayList<>();
              while (rs.next()) {
                out.add(map(rs));
              }
              return out;
            }
          }
        });
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public SubjectResponse create(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization,
      @Valid @RequestBody SubjectRequest req) {
    UUID userId = bearerAuth.requireUserId(authorization);
    if (jdbc == null) {
      throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Database profile is not active");
    }
    UUID id = UUID.randomUUID();
    return jdbc.execute(
        userId,
        conn -> {
          String sql =
              "INSERT INTO subjects (id, owner_id, name, code, status, created_by, updated_by) "
                  + "VALUES (?, ?, ?, ?, 'ACTIVE', ?, ?) "
                  + "RETURNING id, name, code, status, created_by, created_at, updated_by, updated_at";
          try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setObject(1, id);
            ps.setObject(2, userId);
            ps.setString(3, req.name().trim());
            ps.setString(4, req.code() != null ? req.code().trim() : null);
            ps.setObject(5, userId);
            ps.setObject(6, userId);
            try (ResultSet rs = ps.executeQuery()) {
              rs.next();
              return map(rs);
            }
          }
        });
  }

  @PutMapping("/{id}")
  public SubjectResponse update(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization,
      @PathVariable("id") UUID id,
      @Valid @RequestBody SubjectRequest req) {
    UUID userId = bearerAuth.requireUserId(authorization);
    if (jdbc == null) {
      throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Database profile is not active");
    }
    return jdbc.execute(
        userId,
        conn -> {
          String sql =
              "UPDATE subjects SET name = ?, code = ?, updated_by = ?, updated_at = now() "
                  + "WHERE id = ? AND owner_id = ? AND deleted_at IS NULL "
                  + "RETURNING id, name, code, status, created_by, created_at, updated_by, updated_at";
          try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, req.name().trim());
            ps.setString(2, req.code() != null ? req.code().trim() : null);
            ps.setObject(3, userId);
            ps.setObject(4, id);
            ps.setObject(5, userId);
            try (ResultSet rs = ps.executeQuery()) {
              if (!rs.next()) {
                throw new ApiException(HttpStatus.NOT_FOUND, "Subject not found");
              }
              return map(rs);
            }
          }
        });
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void softDelete(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization,
      @PathVariable("id") UUID id) {
    UUID userId = bearerAuth.requireUserId(authorization);
    if (jdbc == null) {
      throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Database profile is not active");
    }
    jdbc.execute(
        userId,
        conn -> {
          String sql =
              "UPDATE subjects SET status = 'DELETED', deleted_at = now(), updated_by = ?, updated_at = now() "
                  + "WHERE id = ? AND owner_id = ? AND deleted_at IS NULL";
          try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setObject(1, userId);
            ps.setObject(2, id);
            ps.setObject(3, userId);
            if (ps.executeUpdate() == 0) {
              throw new ApiException(HttpStatus.NOT_FOUND, "Subject not found");
            }
            return null;
          }
        });
  }

  private static SubjectResponse map(ResultSet rs) throws SQLException {
    Timestamp updatedAt = rs.getTimestamp("updated_at");
    return new SubjectResponse(
        rs.getObject("id", UUID.class),
        rs.getString("name"),
        rs.getString("code"),
        rs.getString("status"),
        rs.getObject("created_by", UUID.class),
        rs.getTimestamp("created_at").toInstant(),
        rs.getObject("updated_by", UUID.class),
        updatedAt != null ? updatedAt.toInstant() : rs.getTimestamp("created_at").toInstant());
  }
}