package com.centralis.api.ai;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.centralis.api.auth.TokenService;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class RagControllerTest {

  @Autowired private MockMvc mockMvc;
  @Autowired private TokenService tokenService;

  @Test
  void requiresAuthenticationForRagQuery() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/ai/rag-query")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"prompt\":\"Summarize architecture\"}"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void rejectsBlankPrompt() throws Exception {
    String token = tokenService.issue(UUID.randomUUID());
    mockMvc
        .perform(
            post("/api/v1/ai/rag-query")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"prompt\":\"   \"}"))
        .andExpect(status().isBadRequest());
  }

  @Test
  void executesEndToEndRagQueryWithUploadedPdf() throws Exception {
    String token = tokenService.issue(UUID.randomUUID());
    MockMultipartFile pdf =
        new MockMultipartFile(
            "file",
            "spring-architecture.pdf",
            "application/pdf",
            "%PDF-1.4\n%Centralis test".getBytes(StandardCharsets.US_ASCII));

    mockMvc
        .perform(
            multipart("/api/documents")
                .file(pdf)
                .param("title", "Spring Architecture Guide")
                .header("Authorization", "Bearer " + token))
        .andExpect(status().isCreated());

    mockMvc
        .perform(
            post("/api/v1/ai/rag-query")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"prompt\":\"Spring Architecture\",\"topK\":3,\"useMcp\":true}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.citations[0].title").value("Spring Architecture Guide"))
        .andExpect(jsonPath("$.useMcp").value(true))
        .andExpect(jsonPath("$.answer").isNotEmpty());

    mockMvc.perform(get("/api/v1/ai/health")).andExpect(status().isOk());
  }
}
