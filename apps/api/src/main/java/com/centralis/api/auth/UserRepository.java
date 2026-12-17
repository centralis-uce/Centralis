package com.centralis.api.auth;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository {

  Optional<UserAccount> findByEmail(String email);

  Optional<UserAccount> findById(UUID id);

  Optional<UserAccount> register(String email, String fullName, String passwordHash);

  List<UserAccount> findAll();

  boolean updateRole(UUID userId, String role);
}