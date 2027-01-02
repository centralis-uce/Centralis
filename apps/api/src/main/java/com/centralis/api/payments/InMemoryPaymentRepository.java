package com.centralis.api.payments;

import com.centralis.api.auth.UserAccount;
import com.centralis.api.auth.UserRepository;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

@Repository
@Profile("!postgres")
public class InMemoryPaymentRepository implements PaymentRepository {

  private final Map<UUID, Payment> payments = new ConcurrentHashMap<>();

  private final UserRepository users;

  public InMemoryPaymentRepository(UserRepository users) {
    this.users = users;
  }

  @Override
  public Optional<String> findEmail(UUID userId) {
    return users.findById(userId).map(UserAccount::email);
  }

  @Override
  public void create(Payment p) {
    payments.put(p.id(), p);
  }

  @Override
  public Optional<Payment> findById(UUID id) {
    return Optional.ofNullable(payments.get(id));
  }

  @Override
  public Optional<Payment> findBySessionId(String sessionId) {
    return payments.values().stream()
        .filter(p -> p.providerSessionId().equals(sessionId))
        .findFirst();
  }

  @Override
  public Optional<Payment> findByReceiptId(UUID receiptId) {
    return payments.values().stream().filter(p -> receiptId.equals(p.receiptId())).findFirst();
  }

  @Override
  public void markPaid(UUID id, String paymentId, UUID receiptId) {
    payments.computeIfPresent(
        id,
        (k, p) ->
            p.status().equals("PENDING")
                ? copy(p, paymentId, "PAID", receiptId, Instant.now(), null)
                : p);
  }

  @Override
  public void markRefunded(UUID id) {
    payments.computeIfPresent(
        id,
        (k, p) ->
            copy(p, p.providerPaymentId(), "REFUNDED", p.receiptId(), p.paidAt(), Instant.now()));
  }

  private static Payment copy(
      Payment p, String paymentId, String status, UUID receiptId, Instant paid, Instant refunded) {
    return new Payment(
        p.id(), p.userId(), p.providerSessionId(), paymentId, p.planId(), p.amountCents(),
        p.currency(), status, receiptId, paid, refunded);
  }
}
