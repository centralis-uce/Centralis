package com.centralis.api.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class TokenServiceTest {

  private static final String SECRET = "unit-test-secret-1234567890";

  private final TokenService service = new TokenService(SECRET, 60);

  @Test
  void verifiesATokenItIssued() {
    UUID userId = UUID.randomUUID();
    assertEquals(userId, service.verify(service.issue(userId)).orElseThrow());
  }

  @Test
  void rejectsTamperedTokens() {
    String token = service.issue(UUID.randomUUID());
    assertTrue(service.verify(token + "x").isEmpty());
    assertTrue(service.verify("not-a-token").isEmpty());
  }

  @Test
  void rejectsTokensSignedWithAnotherSecret() {
    TokenService other = new TokenService("another-secret-1234567890", 60);
    assertTrue(service.verify(other.issue(UUID.randomUUID())).isEmpty());
  }

  @Test
  void rejectsExpiredTokens() {
    TokenService expired = new TokenService(SECRET, -1);
    assertTrue(service.verify(expired.issue(UUID.randomUUID())).isEmpty());
  }

  @Test
  void rejectsWeakSecrets() {
    assertThrows(IllegalStateException.class, () -> new TokenService("short", 60));
  }
}
