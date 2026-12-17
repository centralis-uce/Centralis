package com.centralis.api.documents;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** Shared helpers for the document endpoint tests. */
abstract class DocumentTestSupport {

  @Autowired protected MockMvc mockMvc;

  protected String registerAndGetToken() throws Exception {
    String email = "u" + UUID.randomUUID().toString().substring(0, 8) + "@uce.edu.ec";
    String body =
        """
        {"email":"%s","password":"Password123","fullName":"Test Student"}
        """
            .formatted(email);
    String response =
        mockMvc
            .perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();
    return JsonPath.read(response, "$.token");
  }

  protected ResultActions upload(String token, byte[] content, String contentType)
      throws Exception {
    MockMultipartFile file = new MockMultipartFile("file", "notes.pdf", contentType, content);
    return mockMvc.perform(
        multipart("/api/documents")
            .file(file)
            .param("title", "My notes")
            .header("Authorization", "Bearer " + token));
  }

  protected static byte[] pdf(int size) {
    byte[] data = new byte[size];
    byte[] magic = "%PDF-1.4".getBytes(StandardCharsets.US_ASCII);
    System.arraycopy(magic, 0, data, 0, magic.length);
    return data;
  }
}
