package com.centralis.api.realtime;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

/** Broadcasts real-time JSON events to connected WebSocket clients. */
@Component
public class NotificationBroadcaster {

  private final Set<WebSocketSession> sessions = ConcurrentHashMap.newKeySet();
  private final ObjectMapper objectMapper;

  public NotificationBroadcaster(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  public void register(WebSocketSession session) {
    sessions.add(session);
  }

  public void unregister(WebSocketSession session) {
    sessions.remove(session);
  }

  public int activeConnections() {
    return (int) sessions.stream().filter(WebSocketSession::isOpen).count();
  }

  public void broadcast(String eventType, String summary, Map<String, Object> metadata) {
    Map<String, Object> payload =
        Map.of(
            "event", eventType,
            "summary", summary,
            "metadata", metadata == null ? Map.of() : metadata,
            "timestamp", Instant.now().toString());
    String json;
    try {
      json = objectMapper.writeValueAsString(payload);
    } catch (JsonProcessingException e) {
      return;
    }
    TextMessage msg = new TextMessage(json);
    for (WebSocketSession session : sessions) {
      if (session.isOpen()) {
        try {
          synchronized (session) {
            session.sendMessage(msg);
          }
        } catch (IOException ignored) {
          sessions.remove(session);
        }
      } else {
        sessions.remove(session);
      }
    }
  }
}