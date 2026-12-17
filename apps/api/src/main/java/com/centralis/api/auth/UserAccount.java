package com.centralis.api.auth;

import java.util.UUID;

public record UserAccount(UUID id, String email, String fullName, String passwordHash, String role) {

  public UserAccount(UUID id, String email, String fullName, String passwordHash) {
    this(id, email, fullName, passwordHash, "STUDENT");
  }
}