package com.centralis.api.documents;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(
    properties = {
      "app.quota.max-documents=2",
      "app.quota.max-bytes=2048",
      "app.storage.dir=target/test-storage"
    })
class DocumentUploadTest extends DocumentTestSupport {

  @Test
  void validPdfIsStoredAndListed() throws Exception {
    String token = registerAndGetToken();
    upload(token, pdf(500), "application/pdf")
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.title").value("My notes"))
        .andExpect(jsonPath("$.fileName").value("notes.pdf"))
        .andExpect(jsonPath("$.sizeBytes").value(500))
        .andExpect(jsonPath("$.status").value("UPLOADED"));
    mockMvc
        .perform(get("/api/documents").header("Authorization", "Bearer " + token))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(1));
  }

  @Test
  void uploadWithoutTokenReturns401() throws Exception {
    MockMultipartFile file = new MockMultipartFile("file", "a.pdf", "application/pdf", pdf(100));
    mockMvc.perform(multipart("/api/documents").file(file)).andExpect(status().isUnauthorized());
  }

  @Test
  void nonPdfContentReturns415() throws Exception {
    String token = registerAndGetToken();
    upload(token, "just text".getBytes(), "text/plain")
        .andExpect(status().isUnsupportedMediaType());
  }

  @Test
  void jsonBodyInsteadOfMultipartReturns415() throws Exception {
    String token = registerAndGetToken();
    mockMvc
        .perform(
            post("/api/documents")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"file\":\"a.pdf\"}")
                .header("Authorization", "Bearer " + token))
        .andExpect(status().isUnsupportedMediaType());
  }

  @Test
  void emptyFileReturns400() throws Exception {
    String token = registerAndGetToken();
    upload(token, new byte[0], "application/pdf").andExpect(status().isBadRequest());
  }

  @Test
  void usersCannotSeeEachOthersDocuments() throws Exception {
    String owner = registerAndGetToken();
    String other = registerAndGetToken();
    upload(owner, pdf(300), "application/pdf").andExpect(status().isCreated());
    mockMvc
        .perform(get("/api/documents").header("Authorization", "Bearer " + other))
        .andExpect(jsonPath("$.length()").value(0));
  }
}
