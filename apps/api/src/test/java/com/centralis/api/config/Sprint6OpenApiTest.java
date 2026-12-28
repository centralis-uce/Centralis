package com.centralis.api.config;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class Sprint6OpenApiTest {

  @Autowired private MockMvc mvc;

  @Test
  void sprint6EndpointsAreDocumentedAndProtected() throws Exception {
    mvc.perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(
            jsonPath("$.paths['/api/payments/checkout-sessions'].post.security").exists())
        .andExpect(jsonPath("$.paths['/api/payments/receipts/{id}/refund'].post.security").exists())
        .andExpect(jsonPath("$.paths['/api/activity'].get.security").exists())
        .andExpect(jsonPath("$.paths['/api/ops/sentry-test'].post.security").exists())
        .andExpect(jsonPath("$.paths['/api/payments/webhooks/stripe'].post").exists())
        .andExpect(
            jsonPath("$.paths['/api/payments/webhooks/stripe'].post.security").doesNotExist());
  }
}
