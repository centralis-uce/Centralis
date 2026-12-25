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
      "app.rate-limit.api-per-minute=20"
    })
@AutoConfigureMockMvc
class RateLimitFilterTest {

  @Autowired private MockMvc mockMvc;

  @Test
  void returns429WhenAuthRateLimitIsExceeded() throws Exception {
    String clientIp = "198.51.100.25";
    String payload = "{\"email\":\"student@uce.edu.ec\",\"password\":\"wrongpass\"}";

    for (int i = 0; i < 3; i++) {
      mockMvc
          .perform(
              post("/api/auth/login")
                  .header("CF-Connecting-IP", clientIp)
                  .contentType(MediaType.APPLICATION_JSON)
                  .content(payload))
          .andExpect(status().isUnauthorized())
          .andExpect(header().string("X-RateLimit-Limit", "3"));
    }

    mockMvc
        .perform(
            post("/api/auth/login")
                .header("CF-Connecting-IP", clientIp)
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
