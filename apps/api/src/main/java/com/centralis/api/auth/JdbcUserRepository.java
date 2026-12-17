package com.centralis.api.auth;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import javax.sql.DataSource;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

/** PostgreSQL store with RBAC role mapping. */
@Repository
@Profile("postgres")
public class JdbcUserRepository implements UserRepository {

  private static final String UNIQUE_VIOLATION = "23505";

  private final DataSource dataSource;

  public JdbcUserRepository(DataSource dataSource) {
    this.dataSource = dataSource;
  }

  @Override
  public Optional<UserAccount> findByEmail(String email) {
    String sql = "SELECT id, email, full_name, password_hash, role FROM find_user_for_login(?)";
    try (Connection connection = dataSource.getConnection();
        PreparedStatement statement = connection.prepareStatement(sql)) {
      statement.setString(1, email);
      try (ResultSet rs = statement.executeQuery()) {
        if (!rs.next()) {
          return Optional.empty();
        }
        return Optional.of(
            new UserAccount(
                rs.getObject("id", UUID.class),
                rs.getString("email"),
                rs.getString("full_name"),
                rs.getString("password_hash"),
                rs.getString("role")));
      }
    } catch (SQLException e) {
      throw new IllegalStateException("Database error while looking up the user", e);
    }
  }

  @Override
  public Optional<UserAccount> findById(UUID id) {
    String sql = "SELECT id, email, full_name, password_hash, role FROM users WHERE id = ? AND deleted_at IS NULL";
    try (Connection connection = dataSource.getConnection();
        PreparedStatement statement = connection.prepareStatement(sql)) {
      statement.setObject(1, id);
      try (ResultSet rs = statement.executeQuery()) {
        if (!rs.next()) {
          return Optional.empty();
        }
        return Optional.of(
            new UserAccount(
                rs.getObject("id", UUID.class),
                rs.getString("email"),
                rs.getString("full_name"),
                rs.getString("password_hash"),
                rs.getString("role")));
      }
    } catch (SQLException e) {
      throw new IllegalStateException("Database error while looking up user by id", e);
    }
  }

  @Override
  public Optional<UserAccount> register(String email, String fullName, String passwordHash) {
    try (Connection connection = dataSource.getConnection();
        PreparedStatement statement =
            connection.prepareStatement("SELECT register_user(?, ?, ?)")) {
      statement.setString(1, email);
      statement.setString(2, fullName);
      statement.setString(3, passwordHash);
      try (ResultSet rs = statement.executeQuery()) {
        rs.next();
        UUID id = rs.getObject(1, UUID.class);
        return Optional.of(new UserAccount(id, email, fullName, passwordHash, "STUDENT"));
      }
    } catch (SQLException e) {
      if (UNIQUE_VIOLATION.equals(e.getSQLState())) {
        return Optional.empty();
      }
      throw new IllegalStateException("Database error while registering the user", e);
    }
  }

  @Override
  public List<UserAccount> findAll() {
    String sql = "SELECT id, email, full_name, password_hash, role FROM users WHERE deleted_at IS NULL ORDER BY created_at ASC";
    try (Connection connection = dataSource.getConnection();
        PreparedStatement statement = connection.prepareStatement(sql);
        ResultSet rs = statement.executeQuery()) {
      List<UserAccount> list = new ArrayList<>();
      while (rs.next()) {
        list.add(
            new UserAccount(
                rs.getObject("id", UUID.class),
                rs.getString("email"),
                rs.getString("full_name"),
                rs.getString("password_hash"),
                rs.getString("role")));
      }
      return list;
    } catch (SQLException e) {
      throw new IllegalStateException("Database error while listing users", e);
    }
  }

  @Override
  public boolean updateRole(UUID userId, String role) {
    String sql = "UPDATE users SET role = ?, updated_at = now() WHERE id = ? AND deleted_at IS NULL";
    try (Connection connection = dataSource.getConnection();
        PreparedStatement statement = connection.prepareStatement(sql)) {
      statement.setString(1, role);
      statement.setObject(2, userId);
      return statement.executeUpdate() > 0;
    } catch (SQLException e) {
      throw new IllegalStateException("Database error while updating role", e);
    }
  }
}