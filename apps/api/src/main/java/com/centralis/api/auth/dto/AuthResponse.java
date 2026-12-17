package com.centralis.api.auth.dto;

public record AuthResponse(String email, String fullName, String role, String message, String token) {

  public AuthResponse(String email, String fullName, String message, String token) {
    this(email, fullName, "STUDENT", message, token);
  }
}