package com.centralis.api.config;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(
    properties = {
      "app.rate-limit.enabled=true",
      "app.rate-limit.auth-per-minute=3",
      "app.rate-limit.api-per-minute=20",
      "app.rate-limit.trust-proxy-headers=false"
    })
@AutoConfigureMockMvc
class RateLimitFilterTest {

  @Autowired private MockMvc mockMvc;

  @Test
  void returns429AndIgnoresSpoofedProxyHeadersWhenUntrusted() throws Exception {
    String payload = "{\"email\":\"student@uce.edu.ec\",\"password\":\"wrongpass\"}";

    for (int i = 0; i < 3; i++) {
      mockMvc
          .perform(
              post("/api/auth/login")
                  .header("CF-Connecting-IP", "198.51.100." + (10 + i))
                  .header("X-Forwarded-For", "203.0.113." + (10 + i))
                  .contentType(MediaType.APPLICATION_JSON)
                  .content(payload))
          .andExpect(status().isUnauthorized())
          .andExpect(header().string("X-RateLimit-Limit", "3"));
    }

    mockMvc
        .perform(
            post("/api/auth/login")
                .header("CF-Connecting-IP", "198.51.100.99")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
        .andExpect(status().isTooManyRequests())
        .andExpect(header().exists("Retry-After"))
        .andExpect(header().string("X-RateLimit-Remaining", "0"))
        .andExpect(jsonPath("$.status").value(429));
  }

  @Test
  void exemptsHealthEndpointFromRateLimiting() throws Exception {
    for (int i = 0; i < 5; i++) {
      mockMvc.perform(get("/actuator/health")).andExpect(status().isOk());
    }
  }
}
