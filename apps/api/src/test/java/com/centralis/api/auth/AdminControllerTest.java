package com.centralis.api.auth;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AdminControllerTest {

  @Autowired private MockMvc mockMvc;
  @Autowired private UserRepository userRepository;
  @Autowired private TokenService tokenService;

  private UserAccount registerAndGetAccount(String email) throws Exception {
    String body =
        """
        {"email":"%s","password":"Password123","fullName":"Admin Suite User"}
        """
            .formatted(email);
    mockMvc
        .perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isCreated());
    return userRepository.findAll().stream()
        .filter(u -> email.equalsIgnoreCase(u.email()))
        .findFirst()
        .orElseThrow();
  }

  @Test
  void listUsersWithoutTokenReturns401() throws Exception {
    mockMvc.perform(get("/api/admin/users")).andExpect(status().isUnauthorized());
  }

  @Test
  void listUsersAsStudentReturns403() throws Exception {
    UserAccount student = registerAndGetAccount("student.admincheck@uce.edu.ec");
    String token = tokenService.issue(student.id());

    mockMvc
        .perform(get("/api/admin/users").header("Authorization", "Bearer " + token))
        .andExpect(status().isForbidden());
  }

  @Test
  void adminCanListUsersAndUpdateRole() throws Exception {
    UserAccount admin = registerAndGetAccount("admin.master@uce.edu.ec");
    userRepository.updateRole(admin.id(), "ADMIN");
    String adminToken = tokenService.issue(admin.id());

    UserAccount target = registerAndGetAccount("target.student@uce.edu.ec");

    mockMvc
        .perform(get("/api/admin/users").header("Authorization", "Bearer " + adminToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].email").exists());

    mockMvc
        .perform(
            patch("/api/admin/users/" + target.id() + "/role")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"role\":\"ADMIN\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.role").value("ADMIN"));
  }

  @Test
  void updateRoleForUnknownUserReturns404() throws Exception {
    UserAccount admin = registerAndGetAccount("admin.notfound@uce.edu.ec");
    userRepository.updateRole(admin.id(), "ADMIN");
    String adminToken = tokenService.issue(admin.id());

    mockMvc
        .perform(
            patch("/api/admin/users/" + UUID.randomUUID() + "/role")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"role\":\"STUDENT\"}"))
        .andExpect(status().isNotFound());
  }
}
