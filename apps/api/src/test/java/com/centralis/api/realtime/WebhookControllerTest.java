package com.centralis.api.realtime;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class WebhookControllerTest {

  @Autowired private MockMvc mockMvc;

  @Test
  void rejectsInvalidWebhookSignature() throws Exception {
    mockMvc
        .perform(
            post("/api/webhooks/documents")
                .contentType(MediaType.APPLICATION_JSON)
                .header("X-Centralis-Signature", "sha256=invalid")
                .content("{\"documentId\":\"123\",\"status\":\"INDEXED\"}"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void acceptsValidHmacSignedWebhook() throws Exception {
    String payload = "{\"documentId\":\"123\",\"status\":\"INDEXED\"}";
    String sig = "sha256=" + WebhookController.hmacSha256Hex(payload, "centralis-dev-webhook-secret");

    mockMvc
        .perform(
            post("/api/webhooks/documents")
                .contentType(MediaType.APPLICATION_JSON)
                .header("X-Centralis-Signature", sig)
                .content(payload))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.accepted").value(true));

    mockMvc
        .perform(get("/api/webhooks/status"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.websocketEndpoint").value("/ws/notifications"));
  }
}