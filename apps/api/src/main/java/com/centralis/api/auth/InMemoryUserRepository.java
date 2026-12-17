package com.centralis.api.auth;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

/** Default store (no database). Used by local runs and tests. */
@Repository
@Profile("!postgres")
public class InMemoryUserRepository implements UserRepository {

  private final Map<String, UserAccount> users = new ConcurrentHashMap<>();

  @Override
  public Optional<UserAccount> findByEmail(String email) {
    return Optional.ofNullable(users.get(email));
  }

  @Override
  public Optional<UserAccount> findById(UUID id) {
    return users.values().stream().filter(u -> u.id().equals(id)).findFirst();
  }

  @Override
  public Optional<UserAccount> register(String email, String fullName, String passwordHash) {
    String role = users.isEmpty() ? "ADMIN" : "STUDENT";
    UserAccount account = new UserAccount(UUID.randomUUID(), email, fullName, passwordHash, role);
    return users.putIfAbsent(email, account) == null ? Optional.of(account) : Optional.empty();
  }

  @Override
  public List<UserAccount> findAll() {
    return List.copyOf(users.values());
  }

  @Override
  public boolean updateRole(UUID userId, String role) {
    Optional<UserAccount> existing = findById(userId);
    if (existing.isEmpty()) {
      return false;
    }
    UserAccount u = existing.get();
    users.put(u.email(), new UserAccount(u.id(), u.email(), u.fullName(), u.passwordHash(), role));
    return true;
  }
}