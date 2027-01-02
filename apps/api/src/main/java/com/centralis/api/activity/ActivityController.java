package com.centralis.api.activity;

import com.centralis.api.auth.BearerAuth;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ActivityController {

  private final ActivityLogService activity;
  private final BearerAuth bearerAuth;

  public ActivityController(ActivityLogService activity, BearerAuth bearerAuth) {
    this.activity = activity;
    this.bearerAuth = bearerAuth;
  }

  @GetMapping("/api/activity")
  @SecurityRequirement(name = "bearerAuth")
  public List<ActivityLog> recent(
      @RequestHeader(value = "Authorization", required = false) String authorization) {
    return activity.recent(bearerAuth.requireUserId(authorization));
  }
}
