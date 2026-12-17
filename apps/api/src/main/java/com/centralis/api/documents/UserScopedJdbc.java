package com.centralis.api.documents;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.UUID;
import javax.sql.DataSource;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/**
 * Runs SQL in one transaction after setting app.current_user_id, so the
 * Row-Level Security policies from CENT-47 only expose that user's rows.
 */
@Component
@Profile("postgres")
public class UserScopedJdbc {

  @FunctionalInterface
  public interface SqlWork<T> {
    T apply(Connection connection) throws SQLException;
  }

  private final DataSource dataSource;

  public UserScopedJdbc(DataSource dataSource) {
    this.dataSource = dataSource;
  }

  public <T> T execute(UUID userId, SqlWork<T> work) {
    try (Connection connection = dataSource.getConnection()) {
      connection.setAutoCommit(false);
      try {
        try (PreparedStatement statement =
            connection.prepareStatement("SELECT set_config('app.current_user_id', ?, true)")) {
          statement.setString(1, userId.toString());
          statement.execute();
        }
        T result = work.apply(connection);
        connection.commit();
        return result;
      } catch (SQLException | RuntimeException e) {
        connection.rollback();
        throw e;
      }
    } catch (SQLException e) {
      throw new IllegalStateException("Database error", e);
    }
  }
}
