package com.centralis.api.payments;

import java.time.Instant;
import java.util.UUID;

public record Payment(
    UUID id,
    UUID userId,
    String providerSessionId,
    String providerPaymentId,
    String planId,
    int amountCents,
    String currency,
    String status,
    UUID receiptId,
    Instant paidAt,
    Instant refundedAt) {}
