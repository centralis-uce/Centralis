package com.centralis.api.payments;

import com.centralis.api.documents.UserScopedJdbc;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import javax.sql.DataSource;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

@Repository
@Profile("postgres")
public class JdbcPaymentRepository implements PaymentRepository {

  private static final String SELECT =
      "SELECT id, user_id, provider_session_id, provider_payment_id, plan_id, amount_cents, "
          + "currency, status, receipt_id, paid_at, refunded_at FROM payments WHERE ";

  private final DataSource dataSource;

  public JdbcPaymentRepository(DataSource dataSource) {
    this.dataSource = dataSource;
  }

  /** The users table has Row-Level Security, so the current user must be set. */
  @Override
  public Optional<String> findEmail(UUID userId) {
    return new UserScopedJdbc(dataSource)
        .execute(
            userId,
            c -> {
              try (PreparedStatement ps = prepare(c, "SELECT email FROM users WHERE id = ?", userId);
                  ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(rs.getString(1)) : Optional.<String>empty();
              }
            });
  }

  @Override
  public void create(Payment p) {
    update(
        "INSERT INTO payments (id, user_id, provider, provider_session_id, plan_id, "
            + "amount_cents, currency, status) VALUES (?, ?, 'stripe', ?, ?, ?, ?, ?)",
        p.id(), p.userId(), p.providerSessionId(), p.planId(), p.amountCents(), p.currency(),
        p.status());
  }

  @Override
  public Optional<Payment> findById(UUID id) {
    return find("id = ?", id);
  }

  @Override
  public Optional<Payment> findBySessionId(String sessionId) {
    return find("provider_session_id = ?", sessionId);
  }

  @Override
  public Optional<Payment> findByReceiptId(UUID receiptId) {
    return find("receipt_id = ?", receiptId);
  }

  @Override
  public void markPaid(UUID id, String paymentId, UUID receiptId) {
    update(
        "UPDATE payments SET status = 'PAID', provider_payment_id = ?, receipt_id = ?, "
            + "paid_at = now() WHERE id = ? AND status = 'PENDING'",
        paymentId, receiptId, id);
  }

  @Override
  public void markRefunded(UUID id) {
    update("UPDATE payments SET status = 'REFUNDED', refunded_at = now() WHERE id = ?", id);
  }

  private void update(String sql, Object... args) {
    try (Connection c = dataSource.getConnection();
        PreparedStatement ps = prepare(c, sql, args)) {
      ps.executeUpdate();
    } catch (SQLException e) {
      throw new IllegalStateException("Database error", e);
    }
  }

  private Optional<Payment> find(String where, Object arg) {
    try (Connection c = dataSource.getConnection();
        PreparedStatement ps = prepare(c, SELECT + where, arg);
        ResultSet rs = ps.executeQuery()) {
      if (!rs.next()) {
        return Optional.empty();
      }
      return Optional.of(
          new Payment(
              rs.getObject(1, UUID.class), rs.getObject(2, UUID.class), rs.getString(3),
              rs.getString(4), rs.getString(5), rs.getInt(6), rs.getString(7), rs.getString(8),
              rs.getObject(9, UUID.class), instant(rs.getTimestamp(10)),
              instant(rs.getTimestamp(11))));
    } catch (SQLException e) {
      throw new IllegalStateException("Database error", e);
    }
  }

  private static PreparedStatement prepare(Connection c, String sql, Object... args)
      throws SQLException {
    PreparedStatement ps = c.prepareStatement(sql);
    for (int i = 0; i < args.length; i++) {
      ps.setObject(i + 1, args[i]);
    }
    return ps;
  }

  private static Instant instant(Timestamp t) {
    return t == null ? null : t.toInstant();
  }
}
