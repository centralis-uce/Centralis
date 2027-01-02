package com.centralis.api.payments;

import com.centralis.api.error.ApiException;
import com.fasterxml.jackson.databind.JsonNode;
import java.time.Duration;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** Minimal Stripe REST client. Only accepts test keys. */
@Component
public class StripeGateway {

  private final String secretKey;
  private final String successUrl;
  private final String cancelUrl;
  private final RestClient client;

  public StripeGateway(
      @Value("${STRIPE_SECRET_KEY:}") String secretKey,
      @Value("${PAYMENT_SUCCESS_URL:}") String successUrl,
      @Value("${PAYMENT_CANCEL_URL:}") String cancelUrl) {
    this.secretKey = secretKey;
    this.successUrl = successUrl;
    this.cancelUrl = cancelUrl;
    SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
    factory.setConnectTimeout(Duration.ofSeconds(10));
    factory.setReadTimeout(Duration.ofSeconds(15));
    this.client =
        RestClient.builder().baseUrl("https://api.stripe.com/v1").requestFactory(factory).build();
  }

  public JsonNode createSession(UUID paymentId, String email, int amountCents) {
    if (successUrl.isBlank() || cancelUrl.isBlank()) {
      throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Payment URLs are not configured");
    }
    MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
    form.add("mode", "payment");
    form.add("success_url", successUrl);
    form.add("cancel_url", cancelUrl);
    form.add("client_reference_id", paymentId.toString());
    form.add("customer_email", email);
    form.add("line_items[0][quantity]", "1");
    form.add("line_items[0][price_data][currency]", "usd");
    form.add("line_items[0][price_data][unit_amount]", String.valueOf(amountCents));
    form.add("line_items[0][price_data][product_data][name]", "Centralis Pro (1 month)");
    return post("/checkout/sessions", form);
  }

  public JsonNode getSession(String sessionId) {
    requireTestKey();
    try {
      return client
          .get()
          .uri("/checkout/sessions/{id}", sessionId)
          .header("Authorization", "Bearer " + secretKey)
          .retrieve()
          .body(JsonNode.class);
    } catch (RestClientException e) {
      throw new ApiException(HttpStatus.BAD_GATEWAY, "Stripe request failed");
    }
  }

  public void refund(String paymentIntent) {
    MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
    form.add("payment_intent", paymentIntent);
    post("/refunds", form);
  }

  private JsonNode post(String path, MultiValueMap<String, String> form) {
    requireTestKey();
    try {
      return client
          .post()
          .uri(path)
          .header("Authorization", "Bearer " + secretKey)
          .contentType(MediaType.APPLICATION_FORM_URLENCODED)
          .body(form)
          .retrieve()
          .body(JsonNode.class);
    } catch (RestClientException e) {
      throw new ApiException(HttpStatus.BAD_GATEWAY, "Stripe request failed");
    }
  }

  private void requireTestKey() {
    if (!secretKey.matches("(sk|rk|rkcs)_test_.+")) {
      throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Stripe test key is not configured");
    }
  }
}
