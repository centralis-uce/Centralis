package com.centralis.api.error;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.centralis.api.auth.TokenService;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class SentryIntegrationTest {

  @Autowired private MockMvc mockMvc;
  @Autowired private TokenService tokenService;

  @Test
  void requiresAuthenticationToTriggerSentryDiagnostic() throws Exception {
    mockMvc.perform(post("/api/ops/sentry-test")).andExpect(status().isUnauthorized());
  }

  @Test
  void capturesControlledServerErrorAndReturns500() throws Exception {
    String token = tokenService.issue(UUID.randomUUID());
    mockMvc
        .perform(post("/api/ops/sentry-test").header("Authorization", "Bearer " + token))
        .andExpect(status().isInternalServerError())
        .andExpect(jsonPath("$.status").value(500))
        .andExpect(jsonPath("$.message").value("Internal server error"));
  }
}
