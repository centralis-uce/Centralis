package com.centralis.api.realtime;

import com.centralis.api.error.ApiException;
import io.swagger.v3.oas.annotations.Operation;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/webhooks")
public class WebhookController {

  private final String webhookSecret;
  private final NotificationBroadcaster broadcaster;

  public WebhookController(
      @Value("${app.webhook.secret:centralis-dev-webhook-secret}") String webhookSecret,
      NotificationBroadcaster broadcaster) {
    this.webhookSecret = webhookSecret;
    this.broadcaster = broadcaster;
  }

  @Operation(summary = "Receive external document indexing webhook signed with HMAC-SHA256")
  @PostMapping("/documents")
  public Map<String, Object> receiveDocumentEvent(
      @RequestHeader(value = "X-Centralis-Signature", required = false) String signature,
      @RequestBody String rawPayload) {
    if (!isValidSignature(rawPayload, signature)) {
      throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or missing X-Centralis-Signature");
    }
    broadcaster.broadcast(
        "WEBHOOK_DOCUMENT_EVENT",
        "External document pipeline event verified",
        Map.of("payloadBytes", rawPayload.length()));
    return Map.of(
        "accepted", true,
        "broadcastRecipients", broadcaster.activeConnections());
  }

  @GetMapping("/status")
  public Map<String, Object> channelStatus() {
    return Map.of(
        "websocketEndpoint", "/ws/notifications",
        "activeSessions", broadcaster.activeConnections());
  }

  public boolean isValidSignature(String payload, String header) {
    if (header == null || !header.startsWith("sha256=")) {
      return false;
    }
    String expected = "sha256=" + hmacSha256Hex(payload, webhookSecret);
    return MessageDigest.isEqual(
        expected.getBytes(StandardCharsets.UTF_8), header.trim().getBytes(StandardCharsets.UTF_8));
  }

  public static String hmacSha256Hex(String payload, String secret) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      byte[] digest = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(digest);
    } catch (GeneralSecurityException e) {
      throw new IllegalStateException("HmacSHA256 not available", e);
    }
  }
}