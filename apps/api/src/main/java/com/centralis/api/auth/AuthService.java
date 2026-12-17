package com.centralis.api.auth;

import com.centralis.api.auth.dto.AuthResponse;
import com.centralis.api.auth.dto.LoginRequest;
import com.centralis.api.auth.dto.RegisterRequest;
import com.centralis.api.error.ApiException;
import java.util.Locale;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

  private final UserRepository repository;
  private final EmailDomainPolicy domainPolicy;
  private final TokenService tokenService;
  private final PasswordEncoder encoder = new BCryptPasswordEncoder();

  public AuthService(
      UserRepository repository, EmailDomainPolicy domainPolicy, TokenService tokenService) {
    this.repository = repository;
    this.domainPolicy = domainPolicy;
    this.tokenService = tokenService;
  }

  public AuthResponse register(RegisterRequest request) {
    String email = requireInstitutional(request.email());
    String hash = encoder.encode(request.password());
    UserAccount account =
        repository
            .register(email, request.fullName().trim(), hash)
            .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "Email is already registered"));
    return respond(account, "Registration successful");
  }

  public AuthResponse login(LoginRequest request) {
    String email = requireInstitutional(request.email());
    UserAccount account =
        repository
            .findByEmail(email)
            .filter(user -> encoder.matches(request.password(), user.passwordHash()))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
    return respond(account, "Login successful");
  }

  public Optional<UserAccount> authenticateBasic(String rawEmail, String rawPassword) {
    if (rawEmail == null || rawPassword == null || !domainPolicy.isInstitutional(rawEmail)) {
      return Optional.empty();
    }
    String normalized = rawEmail.trim().toLowerCase(Locale.ROOT);
    return repository
        .findByEmail(normalized)
        .filter(user -> encoder.matches(rawPassword, user.passwordHash()));
  }

  private AuthResponse respond(UserAccount account, String message) {
    String token = tokenService.issue(account.id());
    return new AuthResponse(account.email(), account.fullName(), account.role(), message, token);
  }

  private String requireInstitutional(String rawEmail) {
    if (!domainPolicy.isInstitutional(rawEmail)) {
      String message = "Only @" + domainPolicy.getAllowedDomain() + " emails are allowed";
      throw new ApiException(HttpStatus.FORBIDDEN, message);
    }
    return rawEmail.trim().toLowerCase(Locale.ROOT);
  }
}