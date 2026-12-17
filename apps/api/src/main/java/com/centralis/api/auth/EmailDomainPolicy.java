package com.centralis.api.auth;

import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Accepts only institutional emails (default domain: uce.edu.ec). */
@Component
public class EmailDomainPolicy {

  private final String allowedDomain;

  public EmailDomainPolicy(@Value("${app.auth.allowed-domain}") String allowedDomain) {
    this.allowedDomain = allowedDomain.trim().toLowerCase(Locale.ROOT);
  }

  public boolean isInstitutional(String email) {
    if (email == null) {
      return false;
    }
    String normalized = email.trim().toLowerCase(Locale.ROOT);
    int at = normalized.lastIndexOf('@');
    return at > 0 && normalized.substring(at + 1).equals(allowedDomain);
  }

  public String getAllowedDomain() {
    return allowedDomain;
  }
}
