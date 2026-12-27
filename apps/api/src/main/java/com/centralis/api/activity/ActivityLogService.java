package com.centralis.api.activity;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

/** Activity log in MongoDB. A logging failure never breaks the request. */
@Service
public class ActivityLogService {

  private static final Logger log = LoggerFactory.getLogger(ActivityLogService.class);
  private static final String COLLECTION = "activity_logs";

  private final MongoTemplate mongo;

  public ActivityLogService(MongoTemplate mongo) {
    this.mongo = mongo;
  }

  public void record(UUID userId, String action, UUID targetId) {
    try {
      mongo.insert(
          new ActivityLog(userId.toString(), action, String.valueOf(targetId), Instant.now()),
          COLLECTION);
      log.info("Activity saved: {} {}", action, targetId);
    } catch (Exception e) {
      log.warn("MongoDB write failed: {}", e.getMessage());
    }
  }

  public List<ActivityLog> recent(UUID userId) {
    Query query =
        new Query(Criteria.where("userId").is(userId.toString()))
            .with(Sort.by(Sort.Direction.DESC, "createdAt"))
            .limit(20);
    return mongo.find(query, ActivityLog.class, COLLECTION);
  }
}
