package com.centralis.api.error;

import com.centralis.api.auth.BearerAuth;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Diagnostic endpoint for verifying Sentry 500 error reporting in QA/Prod defenses. */
@RestController
@RequestMapping("/api/ops")
public class SentryDiagnosticController {

  private final BearerAuth bearerAuth;

  public SentryDiagnosticController(BearerAuth bearerAuth) {
    this.bearerAuth = bearerAuth;
  }

  @PostMapping("/sentry-test")
  @Operation(summary = "Trigger a controlled 500 error to verify Sentry reporting")
  public void triggerControlledError(
      @Parameter(hidden = true)
          @RequestHeader(value = "Authorization", required = false)
          String authorization) {
    bearerAuth.requireUserId(authorization);
    throw new IllegalStateException("Controlled Sentry diagnostic error for defense verification");
  }
}
