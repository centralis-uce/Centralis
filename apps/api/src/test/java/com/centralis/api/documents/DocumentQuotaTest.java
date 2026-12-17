package com.centralis.api.documents;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(
    properties = {
      "app.quota.max-documents=2",
      "app.quota.max-bytes=2048",
      "app.storage.dir=target/test-storage"
    })
class DocumentQuotaTest extends DocumentTestSupport {

  @Test
  void exceedingTheDocumentCountReturns413() throws Exception {
    String token = registerAndGetToken();
    upload(token, pdf(100), "application/pdf").andExpect(status().isCreated());
    upload(token, pdf(100), "application/pdf").andExpect(status().isCreated());
    upload(token, pdf(100), "application/pdf").andExpect(status().isPayloadTooLarge());
  }

  @Test
  void exceedingTheStorageBytesReturns413() throws Exception {
    String token = registerAndGetToken();
    upload(token, pdf(3000), "application/pdf").andExpect(status().isPayloadTooLarge());
  }

  @Test
  void rejectedUploadsDoNotConsumeQuota() throws Exception {
    String token = registerAndGetToken();
    upload(token, pdf(3000), "application/pdf").andExpect(status().isPayloadTooLarge());
    quota(token).andExpect(jsonPath("$.usedDocuments").value(0));
  }

  @Test
  void quotaEndpointReportsUsage() throws Exception {
    String token = registerAndGetToken();
    upload(token, pdf(500), "application/pdf").andExpect(status().isCreated());
    quota(token)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.maxDocuments").value(2))
        .andExpect(jsonPath("$.usedDocuments").value(1))
        .andExpect(jsonPath("$.usedBytes").value(500))
        .andExpect(jsonPath("$.maxBytes").value(2048));
  }

  private org.springframework.test.web.servlet.ResultActions quota(String token) throws Exception {
    return mockMvc.perform(get("/api/documents/quota").header("Authorization", "Bearer " + token));
  }
}
