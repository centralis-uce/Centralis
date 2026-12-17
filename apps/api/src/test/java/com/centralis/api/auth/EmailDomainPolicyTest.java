package com.centralis.api.auth;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class EmailDomainPolicyTest {

  private final EmailDomainPolicy policy = new EmailDomainPolicy("uce.edu.ec");

  @Test
  void acceptsInstitutionalEmail() {
    assertTrue(policy.isInstitutional("student@uce.edu.ec"));
  }

  @Test
  void ignoresCaseAndSurroundingSpaces() {
    assertTrue(policy.isInstitutional("  Student@UCE.EDU.EC "));
  }

  @Test
  void rejectsOtherDomains() {
    assertFalse(policy.isInstitutional("student@gmail.com"));
  }

  @Test
  void rejectsLookalikeDomains() {
    assertFalse(policy.isInstitutional("student@uce.edu.ec.evil.com"));
    assertFalse(policy.isInstitutional("student@notuce.edu.ec"));
  }

  @Test
  void rejectsNullAndMissingLocalPart() {
    assertFalse(policy.isInstitutional(null));
    assertFalse(policy.isInstitutional("@uce.edu.ec"));
  }
}
