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
class OpenApiDocsTest {

  @Autowired private MockMvc mockMvc;

  @Test
  void specListsAllSprintTwoEndpoints() throws Exception {
    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.info.title").value("Centralis API"))
        .andExpect(jsonPath("$.paths['/api/auth/register'].post").exists())
        .andExpect(jsonPath("$.paths['/api/auth/login'].post").exists())
        .andExpect(jsonPath("$.paths['/api/documents'].post").exists())
        .andExpect(jsonPath("$.paths['/api/documents'].get").exists())
        .andExpect(jsonPath("$.paths['/api/documents/quota'].get").exists());
  }

  @Test
  void specDescribesRequestAndResponseSchemas() throws Exception {
    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(jsonPath("$.components.schemas.RegisterRequest").exists())
        .andExpect(jsonPath("$.components.schemas.AuthResponse").exists())
        .andExpect(jsonPath("$.components.schemas.DocumentResponse").exists())
        .andExpect(jsonPath("$.components.schemas.QuotaStatus").exists());
  }

  @Test
  void documentEndpointsRequireTheBearerToken() throws Exception {
    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"))
        .andExpect(jsonPath("$.paths['/api/documents/quota'].get.security[0].bearerAuth").exists())
        .andExpect(jsonPath("$.paths['/api/auth/login'].post.security").doesNotExist());
  }

  @Test
  void uploadIsDescribedAsMultipartForm() throws Exception {
    mockMvc
        .perform(get("/v3/api-docs"))
        .andExpect(
            jsonPath("$.paths['/api/documents'].post.requestBody.content['multipart/form-data']")
                .exists())
        .andExpect(
            jsonPath("$.paths['/api/documents'].post.requestBody.content['application/json']")
                .doesNotExist());
  }

  @Test
  void swaggerUiIsServed() throws Exception {
    mockMvc.perform(get("/swagger-ui/index.html")).andExpect(status().isOk());
  }
}
