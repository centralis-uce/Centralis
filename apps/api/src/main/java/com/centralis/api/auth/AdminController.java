package com.centralis.api.auth;

import com.centralis.api.error.ApiException;
import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

  private static final String AUTH = "Authorization";

  private final BearerAuth bearerAuth;
  private final UserRepository userRepository;

  public record UserSummary(UUID id, String email, String fullName, String role) {}

  public record RoleUpdateRequest(@Pattern(regexp = "STUDENT|ADMIN") String role) {}

  public AdminController(BearerAuth bearerAuth, UserRepository userRepository) {
    this.bearerAuth = bearerAuth;
    this.userRepository = userRepository;
  }

  @GetMapping("/users")
  public List<UserSummary> listUsers(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization) {
    bearerAuth.requireAdmin(authorization);
    return userRepository.findAll().stream()
        .map(u -> new UserSummary(u.id(), u.email(), u.fullName(), u.role()))
        .toList();
  }

  @PatchMapping("/users/{id}/role")
  public UserSummary updateRole(
      @Parameter(hidden = true) @RequestHeader(value = AUTH, required = false) String authorization,
      @PathVariable("id") UUID id,
      @Valid @RequestBody RoleUpdateRequest request) {
    bearerAuth.requireAdmin(authorization);
    if (!userRepository.updateRole(id, request.role())) {
      throw new ApiException(HttpStatus.NOT_FOUND, "User not found");
    }
    UserAccount updated =
        userRepository
            .findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    return new UserSummary(updated.id(), updated.email(), updated.fullName(), updated.role());
  }
}