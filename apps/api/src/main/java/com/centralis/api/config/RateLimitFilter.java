package com.centralis.api.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Sliding-window per-IP rate limiter with stricter quotas on authentication endpoints.
 * Includes bounded-memory TTL eviction and configurable proxy header trust (CF-Connecting-IP / X-Forwarded-For).
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class RateLimitFilter extends OncePerRequestFilter {

  private static final long WINDOW_MILLIS = 60_000L;
  private static final int MAX_COUNTERS = 10_000;

  private final boolean enabled;
  private final int authPerMinute;
  private final int apiPerMinute;
  private final boolean trustProxyHeaders;
  private final Map<String, WindowCounter> counters = new ConcurrentHashMap<>();
  private final AtomicLong lastCleanupMs = new AtomicLong(Instant.now().toEpochMilli());

  public RateLimitFilter(
      @Value("${app.rate-limit.enabled:true}") boolean enabled,
      @Value("${app.rate-limit.auth-per-minute:10}") int authPerMinute,
      @Value("${app.rate-limit.api-per-minute:60}") int apiPerMinute,
      @Value("${app.rate-limit.trust-proxy-headers:false}") boolean trustProxyHeaders) {
    this.enabled = enabled;
    this.authPerMinute = Math.max(1, authPerMinute);
    this.apiPerMinute = Math.max(1, apiPerMinute);
    this.trustProxyHeaders = trustProxyHeaders;
  }

  @Override
  protected boolean shouldNotFilter(HttpServletRequest request) {
    if (!enabled) {
      return true;
    }
    String path = request.getRequestURI();
    return path.startsWith("/actuator/health")
        || path.startsWith("/swagger-ui")
        || path.startsWith("/v3/api-docs");
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    long now = Instant.now().toEpochMilli();
    evictExpiredIfNeeded(now);

    String path = request.getRequestURI();
    boolean isAuthRoute = path.startsWith("/api/auth/") || path.startsWith("/auth/");
    int limit = isAuthRoute ? authPerMinute : apiPerMinute;
    String tier = isAuthRoute ? "auth" : "api";
    String clientIp = resolveClientIp(request);
    String bucketKey = tier + ":" + clientIp;

    WindowCounter counter = counters.get(bucketKey);
    if (counter == null) {
      if (counters.size() >= MAX_COUNTERS) {
        evictExpired(now);
      }
      if (counters.size() >= MAX_COUNTERS) {
        counters.clear();
      }
      counter = counters.computeIfAbsent(bucketKey, k -> new WindowCounter(now));
    }

    RateDecision decision = counter.tryConsume(now, limit, WINDOW_MILLIS);

    response.setHeader("X-RateLimit-Limit", String.valueOf(limit));
    response.setHeader("X-RateLimit-Remaining", String.valueOf(decision.remaining()));

    if (!decision.allowed()) {
      response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
      response.setHeader("Retry-After", String.valueOf(decision.retryAfterSeconds()));
      response.setContentType(MediaType.APPLICATION_JSON_VALUE);
      response
          .getWriter()
          .write(
              "{\"status\":429,\"error\":\"Too Many Requests\",\"message\":\"Rate limit exceeded for "
                  + tier
                  + " endpoints. Try again later.\"}");
      return;
    }

    filterChain.doFilter(request, response);
  }

  private void evictExpiredIfNeeded(long nowMs) {
    long prev = lastCleanupMs.get();
    if (nowMs - prev >= WINDOW_MILLIS && lastCleanupMs.compareAndSet(prev, nowMs)) {
      evictExpired(nowMs);
    }
  }

  private void evictExpired(long nowMs) {
    counters.entrySet().removeIf(entry -> entry.getValue().isExpired(nowMs, WINDOW_MILLIS));
  }

  private String resolveClientIp(HttpServletRequest request) {
    if (trustProxyHeaders) {
      String cfIp = request.getHeader("CF-Connecting-IP");
      if (cfIp != null && !cfIp.isBlank()) {
        return cfIp.trim();
      }
      String xff = request.getHeader("X-Forwarded-For");
      if (xff != null && !xff.isBlank()) {
        return xff.split(",")[0].trim();
      }
    }
    return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
  }

  private record RateDecision(boolean allowed, int remaining, long retryAfterSeconds) {}

  private static final class WindowCounter {
    private long windowStartMs;
    private int count;

    WindowCounter(long windowStartMs) {
      this.windowStartMs = windowStartMs;
    }

    synchronized boolean isExpired(long nowMs, long windowMs) {
      return nowMs - windowStartMs >= windowMs;
    }

    synchronized RateDecision tryConsume(long nowMs, int limit, long windowMs) {
      if (nowMs - windowStartMs >= windowMs) {
        windowStartMs = nowMs;
        count = 0;
      }
      if (count >= limit) {
        long remainingMs = Math.max(1_000L, windowMs - (nowMs - windowStartMs));
        long retryAfterSec = (remainingMs + 999L) / 1000L;
        return new RateDecision(false, 0, retryAfterSec);
      }
      count++;
      return new RateDecision(true, Math.max(0, limit - count), 0L);
    }
  }
}
