package com.centralis.api.payments;

import com.centralis.api.auth.BearerAuth;
import com.centralis.api.error.ApiException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

  private static final String AUTH = "Authorization";

  public record CheckoutRequest(String planId, String provider) {}

  private final PaymentService service;
  private final BearerAuth bearerAuth;
  private final ObjectMapper mapper;
  private final String webhookSecret;

  public PaymentController(
      PaymentService service,
      BearerAuth bearerAuth,
      ObjectMapper mapper,
      @Value("${STRIPE_WEBHOOK_SECRET:}") String webhookSecret) {
    this.service = service;
    this.bearerAuth = bearerAuth;
    this.mapper = mapper;
    this.webhookSecret = webhookSecret;
  }

  @PostMapping("/checkout-sessions")
  @ResponseStatus(HttpStatus.CREATED)
  public PaymentService.CheckoutSession checkout(
      @RequestHeader(value = AUTH, required = false) String authorization,
      @RequestBody CheckoutRequest request) {
    UUID userId = bearerAuth.requireUserId(authorization);
    return service.checkout(userId, request.planId(), request.provider());
  }

  @GetMapping("/checkout-sessions/{id}")
  public PaymentService.CheckoutSession status(
      @RequestHeader(value = AUTH, required = false) String authorization,
      @PathVariable("id") UUID id) {
    return service.status(bearerAuth.requireUserId(authorization), id);
  }

  @PostMapping("/webhooks/stripe")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void webhook(
      @RequestHeader(value = "Stripe-Signature", required = false) String signature,
      @RequestBody String payload) {
    if (!StripeSignature.isValid(
        payload, signature, webhookSecret, Instant.now().getEpochSecond())) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid signature");
    }
    try {
      service.handleEvent(mapper.readTree(payload));
    } catch (JsonProcessingException e) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid payload");
    }
  }

  @GetMapping("/receipts/{id}")
  public PaymentService.Receipt receipt(
      @RequestHeader(value = AUTH, required = false) String authorization,
      @PathVariable("id") UUID id) {
    return service.receipt(bearerAuth.requireUserId(authorization), id);
  }

  @PostMapping("/receipts/{id}/refund")
  public PaymentService.Receipt refund(
      @RequestHeader(value = AUTH, required = false) String authorization,
      @PathVariable("id") UUID id) {
    return service.refund(bearerAuth.requireUserId(authorization), id);
  }
}
