package com.centralis.api.auth;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest(properties = "app.rate-limit.enabled=false")
@AutoConfigureMockMvc
class AuthControllerTest {

  @Autowired private MockMvc mockMvc;

  private ResultActions register(String email, String password) throws Exception {
    String body =
        """
        {"email":"%s","password":"%s","fullName":"Test Student"}
        """
            .formatted(email, password);
    return send("/api/auth/register", body);
  }

  private ResultActions login(String email, String password) throws Exception {
    String body =
        """
        {"email":"%s","password":"%s"}
        """
            .formatted(email, password);
    return send("/api/auth/login", body);
  }

  private ResultActions send(String path, String body) throws Exception {
    return mockMvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(body));
  }

  @Test
  void registerWithInstitutionalEmailReturns201() throws Exception {
    register("ana@uce.edu.ec", "Password123")
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.email").value("ana@uce.edu.ec"));
  }

  @Test
  void registerWithNonInstitutionalEmailReturns403() throws Exception {
    register("ana@gmail.com", "Password123").andExpect(status().isForbidden());
  }

  @Test
  void registerWithMalformedEmailReturns400() throws Exception {
    register("not-an-email", "Password123").andExpect(status().isBadRequest());
  }

  @Test
  void registerWithShortPasswordReturns400() throws Exception {
    register("short@uce.edu.ec", "abc").andExpect(status().isBadRequest());
  }

  @Test
  void duplicateRegistrationReturns409() throws Exception {
    register("dup@uce.edu.ec", "Password123").andExpect(status().isCreated());
    register("dup@uce.edu.ec", "Password123").andExpect(status().isConflict());
  }

  @Test
  void loginWithValidCredentialsReturns200() throws Exception {
    register("login@uce.edu.ec", "Password123").andExpect(status().isCreated());
    login("login@uce.edu.ec", "Password123").andExpect(status().isOk());
  }

  @Test
  void loginWithWrongPasswordReturns401() throws Exception {
    register("wrong@uce.edu.ec", "Password123").andExpect(status().isCreated());
    login("wrong@uce.edu.ec", "BadPassword1").andExpect(status().isUnauthorized());
  }

  @Test
  void loginWithNonInstitutionalEmailReturns403() throws Exception {
    login("ana@gmail.com", "Password123").andExpect(status().isForbidden());
  }
}
