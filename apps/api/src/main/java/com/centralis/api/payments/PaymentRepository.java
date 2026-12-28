package com.centralis.api.payments;

import java.util.Optional;
import java.util.UUID;

public interface PaymentRepository {

  Optional<String> findEmail(UUID userId);

  void create(Payment payment);

  Optional<Payment> findById(UUID id);

  Optional<Payment> findBySessionId(String providerSessionId);

  Optional<Payment> findByReceiptId(UUID receiptId);

  /** PENDING to PAID. Does nothing if the payment was already processed. */
  void markPaid(UUID id, String providerPaymentId, UUID receiptId);

  void markRefunded(UUID id);
}
