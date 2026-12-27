package com.centralis.api.activity;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.data.mongodb.core.MongoTemplate;

class ActivityLogServiceTest {

  @Test
  void requestSurvivesWhenMongoIsDown() {
    MongoTemplate mongo = mock(MongoTemplate.class);
    when(mongo.insert(any(ActivityLog.class), anyString()))
        .thenThrow(new IllegalStateException("down"));

    assertDoesNotThrow(
        () ->
            new ActivityLogService(mongo)
                .record(UUID.randomUUID(), "DOCUMENT_UPLOADED", UUID.randomUUID()));
  }
}
