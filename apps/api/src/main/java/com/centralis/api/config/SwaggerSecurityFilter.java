package com.centralis.api.config;

import com.centralis.api.auth.AuthService;
import com.centralis.api.auth.TokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Enforces environment-aware Swagger protection:
 * - QA (app.swagger.protect=false): open access to /swagger-ui and /v3/api-docs.
 * - Production (app.swagger.protect=true): requires Bearer token or institutional Basic Auth.
 */
@Component
public class SwaggerSecurityFilter extends OncePerRequestFilter {

  private final boolean protectSwagger;
  private final TokenService tokenService;
  private final AuthService authService;

  public SwaggerSecurityFilter(
      @Value("${app.swagger.protect:false}") boolean protectSwagger,
      TokenService tokenService,
      AuthService authService) {
    this.protectSwagger = protectSwagger;
    this.tokenService = tokenService;
    this.authService = authService;
  }

  @Override
  protected boolean shouldNotFilter(HttpServletRequest request) {
    if (!protectSwagger) {
      return true;
    }
    String path = request.getRequestURI();
    return !(path.startsWith("/swagger-ui") || path.startsWith("/v3/api-docs"));
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    String auth = request.getHeader("Authorization");
    if (isAuthorized(auth)) {
      filterChain.doFilter(request, response);
      return;
    }
    response.setHeader("WWW-Authenticate", "Basic realm=\"Centralis Production API Docs\"");
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    response.setContentType("application/json");
    response.getWriter().write("{\"error\":\"Authentication required to access Swagger in production\"}");
  }

  private boolean isAuthorized(String authHeader) {
    if (authHeader == null || authHeader.isBlank()) {
      return false;
    }
    if (authHeader.startsWith("Bearer ")) {
      String token = authHeader.substring(7).trim();
      return tokenService.verify(token).isPresent();
    }
    if (authHeader.startsWith("Basic ")) {
      try {
        byte[] decoded = Base64.getDecoder().decode(authHeader.substring(6).trim());
        String pair = new String(decoded, StandardCharsets.UTF_8);
        int idx = pair.indexOf(':');
        if (idx <= 0) {
          return false;
        }
        String email = pair.substring(0, idx);
        String password = pair.substring(idx + 1);
        return authService.authenticateBasic(email, password).isPresent();
      } catch (IllegalArgumentException e) {
        return false;
      }
    }
    return false;
  }
}