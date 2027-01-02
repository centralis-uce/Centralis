package com.centralis.api.documents;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.util.UUID;
import java.util.function.Supplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

/** Redis cache for the storage quota. If Redis is down, the database answers. */
@Component
public class QuotaCache {

  private static final Logger log = LoggerFactory.getLogger(QuotaCache.class);

  private final StringRedisTemplate redis;
  private final ObjectMapper mapper;
  private final Duration ttl;

  public QuotaCache(
      StringRedisTemplate redis,
      ObjectMapper mapper,
      @Value("${app.cache.quota-ttl-seconds:60}") long ttlSeconds) {
    this.redis = redis;
    this.mapper = mapper;
    this.ttl = Duration.ofSeconds(ttlSeconds);
  }

  public QuotaStatus get(UUID userId, Supplier<QuotaStatus> loader) {
    try {
      String cached = redis.opsForValue().get(key(userId));
      if (cached != null) {
        log.info("Quota cache hit for user {}", userId);
        return mapper.readValue(cached, QuotaStatus.class);
      }
    } catch (Exception e) {
      log.warn("Redis read failed: {}", e.getMessage());
    }
    QuotaStatus fresh = loader.get();
    try {
      redis.opsForValue().set(key(userId), mapper.writeValueAsString(fresh), ttl);
    } catch (Exception e) {
      log.warn("Redis write failed: {}", e.getMessage());
    }
    return fresh;
  }

  public void evict(UUID userId) {
    try {
      redis.delete(key(userId));
    } catch (Exception e) {
      log.warn("Redis delete failed: {}", e.getMessage());
    }
  }

  private static String key(UUID userId) {
    return "quota:" + userId;
  }
}
