package com.centralis.api.realtime;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
public class NotificationWebSocketHandler extends TextWebSocketHandler {

  private final NotificationBroadcaster broadcaster;

  public NotificationWebSocketHandler(NotificationBroadcaster broadcaster) {
    this.broadcaster = broadcaster;
  }

  @Override
  public void afterConnectionEstablished(WebSocketSession session) throws Exception {
    broadcaster.register(session);
    session.sendMessage(
        new TextMessage("{\"event\":\"CONNECTED\",\"summary\":\"Centralis live channel ready\"}"));
  }

  @Override
  protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
    if ("PING".equalsIgnoreCase(message.getPayload().trim())) {
      session.sendMessage(new TextMessage("{\"event\":\"PONG\"}"));
    }
  }

  @Override
  public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
    broadcaster.unregister(session);
  }
}