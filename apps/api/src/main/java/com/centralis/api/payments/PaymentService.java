package com.centralis.api.payments;

import com.centralis.api.error.ApiException;
import com.fasterxml.jackson.databind.JsonNode;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class PaymentService {

  static final String PLAN = "PRO_MONTHLY";
  static final int PRICE_CENTS = 499;

  public record CheckoutSession(
      UUID sessionId,
      String status,
      String checkoutUrl,
      String amount,
      String currency,
      UUID receiptId) {}

  public record Receipt(
      UUID receiptId,
      String number,
      String status,
      String planId,
      String amount,
      String currency,
      String provider,
      String providerReference,
      String customerEmail,
      Instant issuedAt,
      Instant refundedAt) {}

  private final PaymentRepository payments;
  private final StripeGateway stripe;

  public PaymentService(PaymentRepository payments, StripeGateway stripe) {
    this.payments = payments;
    this.stripe = stripe;
  }

  public CheckoutSession checkout(UUID userId, String planId, String provider) {
    if (!PLAN.equals(planId)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown plan");
    }
    if ("paypal".equals(provider)) {
      throw new ApiException(HttpStatus.NOT_IMPLEMENTED, "PayPal is not available yet");
    }
    if (!"stripe".equals(provider)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown provider");
    }
    UUID id = UUID.randomUUID();
    JsonNode session = stripe.createSession(id, email(userId), PRICE_CENTS);
    Payment payment =
        new Payment(
            id, userId, session.path("id").asText(), null, PLAN, PRICE_CENTS, "USD", "PENDING",
            null, null, null);
    payments.create(payment);
    return view(payment, session.path("url").asText());
  }

  /** Also asks Stripe while pending, so local tests work without a public webhook. */
  public CheckoutSession status(UUID userId, UUID id) {
    Payment payment = owned(userId, payments.findById(id).orElse(null));
    if (payment.status().equals("PENDING")) {
      confirm(payment, stripe.getSession(payment.providerSessionId()));
      payment = payments.findById(id).orElseThrow();
    }
    return view(payment, null);
  }

  public void handleEvent(JsonNode event) {
    if ("checkout.session.completed".equals(event.path("type").asText())) {
      JsonNode session = event.path("data").path("object");
      payments
          .findBySessionId(session.path("id").asText())
          .ifPresent(payment -> confirm(payment, session));
    }
  }

  public Receipt receipt(UUID userId, UUID receiptId) {
    Payment p = owned(userId, payments.findByReceiptId(receiptId).orElse(null));
    String number = "CENT-" + p.receiptId().toString().substring(0, 8).toUpperCase();
    return new Receipt(
        p.receiptId(), number, p.status(), p.planId(), amount(p), p.currency(), "stripe",
        p.providerPaymentId(), email(userId), p.paidAt(), p.refundedAt());
  }

  public Receipt refund(UUID userId, UUID receiptId) {
    Payment p = owned(userId, payments.findByReceiptId(receiptId).orElse(null));
    if (!p.status().equals("PAID")) {
      throw new ApiException(HttpStatus.CONFLICT, "Only paid receipts can be refunded");
    }
    stripe.refund(p.providerPaymentId());
    payments.markRefunded(p.id());
    return receipt(userId, receiptId);
  }

  private void confirm(Payment payment, JsonNode session) {
    if ("paid".equals(session.path("payment_status").asText())) {
      payments.markPaid(
          payment.id(), session.path("payment_intent").asText(), UUID.randomUUID());
    }
  }

  private String email(UUID userId) {
    return payments
        .findEmail(userId)
        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Unknown user"));
  }

  private static Payment owned(UUID userId, Payment payment) {
    if (payment == null || !payment.userId().equals(userId)) {
      throw new ApiException(HttpStatus.NOT_FOUND, "Payment not found");
    }
    return payment;
  }

  private static String amount(Payment p) {
    return BigDecimal.valueOf(p.amountCents(), 2).toPlainString();
  }

  private static CheckoutSession view(Payment p, String url) {
    String status = p.status().equals("PENDING") ? "PENDING" : "COMPLETED";
    return new CheckoutSession(p.id(), status, url, amount(p), p.currency(), p.receiptId());
  }
}
