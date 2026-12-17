package com.centralis.api.auth;

import com.centralis.api.error.ApiException;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/** Extracts the authenticated user id and enforces RBAC roles. */
@Component
public class BearerAuth {

  private static final String PREFIX = "Bearer ";

  private final TokenService tokenService;
  private final UserRepository userRepository;

  @Autowired
  public BearerAuth(TokenService tokenService, UserRepository userRepository) {
    this.tokenService = tokenService;
    this.userRepository = userRepository;
  }

  public BearerAuth(TokenService tokenService) {
    this(tokenService, null);
  }

  public UUID requireUserId(String authorizationHeader) {
    if (authorizationHeader == null || !authorizationHeader.startsWith(PREFIX)) {
      throw new ApiException(HttpStatus.UNAUTHORIZED, "Missing bearer token");
    }
    String token = authorizationHeader.substring(PREFIX.length()).trim();
    return tokenService
        .verify(token)
        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired token"));
  }

  public UserAccount requireAdmin(String authorizationHeader) {
    UUID userId = requireUserId(authorizationHeader);
    if (userRepository == null) {
      throw new ApiException(HttpStatus.FORBIDDEN, "Administrator role required");
    }
    UserAccount user =
        userRepository
            .findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
    if (!"ADMIN".equalsIgnoreCase(user.role())) {
      throw new ApiException(HttpStatus.FORBIDDEN, "Administrator role (ADMIN) required");
    }
    return user;
  }
}