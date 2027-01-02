package com.centralis.api.activity;

import java.time.Instant;

public record ActivityLog(String userId, String action, String targetId, Instant createdAt) {}
