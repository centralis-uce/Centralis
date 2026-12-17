package com.centralis.api.auth;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Issues and verifies signed tokens: {userId}.{expiryEpochSeconds}.{HMAC-SHA256}. */
@Component
public class TokenService {

  private static final String ALGORITHM = "HmacSHA256";

  private final byte[] secret;
  private final long ttlSeconds;

  public TokenService(
      @Value("${app.auth.token-secret}") String secret,
      @Value("${app.auth.token-ttl-minutes}") long ttlMinutes) {
    if (secret.length() < 16) {
      throw new IllegalStateException("AUTH_TOKEN_SECRET must have at least 16 characters");
    }
    this.secret = secret.getBytes(StandardCharsets.UTF_8);
    this.ttlSeconds = ttlMinutes * 60;
  }

  public String issue(UUID userId) {
    String payload = userId + "." + (Instant.now().getEpochSecond() + ttlSeconds);
    return payload + "." + sign(payload);
  }

  public Optional<UUID> verify(String token) {
    String[] parts = token.split("\\.");
    if (parts.length != 3) {
      return Optional.empty();
    }
    byte[] expected = sign(parts[0] + "." + parts[1]).getBytes(StandardCharsets.UTF_8);
    if (!MessageDigest.isEqual(expected, parts[2].getBytes(StandardCharsets.UTF_8))) {
      return Optional.empty();
    }
    try {
      if (Long.parseLong(parts[1]) < Instant.now().getEpochSecond()) {
        return Optional.empty();
      }
      return Optional.of(UUID.fromString(parts[0]));
    } catch (IllegalArgumentException e) {
      return Optional.empty();
    }
  }

  private String sign(String payload) {
    try {
      Mac mac = Mac.getInstance(ALGORITHM);
      mac.init(new SecretKeySpec(secret, ALGORITHM));
      byte[] signature = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
      return Base64.getUrlEncoder().withoutPadding().encodeToString(signature);
    } catch (GeneralSecurityException e) {
      throw new IllegalStateException("Cannot sign token", e);
    }
  }
}
