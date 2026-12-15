package com.centralis.api.subjects;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.centralis.api.auth.BearerAuth;
import com.centralis.api.documents.UserScopedJdbc;
import com.centralis.api.error.ApiException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class SubjectControllerTest {

  @Test
  void listReturnsEmptyWhenDatabaseProfileIsInactive() {
    BearerAuth bearerAuth = mock(BearerAuth.class);
    UUID userId = UUID.randomUUID();
    when(bearerAuth.requireUserId("Bearer valid")).thenReturn(userId);

    SubjectController controller = new SubjectController(bearerAuth, null);
    List<SubjectController.SubjectResponse> result = controller.list("Bearer valid");

    assertTrue(result.isEmpty());
  }

  @Test
  void createThrows503WhenDatabaseProfileIsInactive() {
    BearerAuth bearerAuth = mock(BearerAuth.class);
    UUID userId = UUID.randomUUID();
    when(bearerAuth.requireUserId("Bearer valid")).thenReturn(userId);

    SubjectController controller = new SubjectController(bearerAuth, null);
    ApiException ex =
        assertThrows(
            ApiException.class,
            () ->
                controller.create(
                    "Bearer valid",
                    new SubjectController.SubjectRequest("Sistemas Distribuidos", "SD-101")));

    assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ex.getStatus());
  }

  @Test
  void createReturnsMappedSubjectResponseWithJdbc() throws Exception {
    BearerAuth bearerAuth = mock(BearerAuth.class);
    UUID userId = UUID.randomUUID();
    UUID subjectId = UUID.randomUUID();
    Instant now = Instant.now();
    when(bearerAuth.requireUserId("Bearer valid")).thenReturn(userId);

    Connection conn = mock(Connection.class);
    PreparedStatement ps = mock(PreparedStatement.class);
    ResultSet rs = mock(ResultSet.class);

    when(conn.prepareStatement(anyString())).thenReturn(ps);
    when(ps.executeQuery()).thenReturn(rs);
    when(rs.next()).thenReturn(true, false);
    when(rs.getObject("id", UUID.class)).thenReturn(subjectId);
    when(rs.getString("name")).thenReturn("Arquitectura de Software");
    when(rs.getString("code")).thenReturn("ASW-401");
    when(rs.getString("status")).thenReturn("ACTIVE");
    when(rs.getObject("created_by", UUID.class)).thenReturn(userId);
    when(rs.getTimestamp("created_at")).thenReturn(Timestamp.from(now));
    when(rs.getObject("updated_by", UUID.class)).thenReturn(userId);
    when(rs.getTimestamp("updated_at")).thenReturn(Timestamp.from(now));

    UserScopedJdbc jdbc = mock(UserScopedJdbc.class);
    when(jdbc.execute(eq(userId), any()))
        .thenAnswer(
            invocation -> {
              UserScopedJdbc.SqlWork<?> work = invocation.getArgument(1);
              return work.apply(conn);
            });

    SubjectController controller = new SubjectController(bearerAuth, jdbc);
    SubjectController.SubjectResponse created =
        controller.create(
            "Bearer valid",
            new SubjectController.SubjectRequest("  Arquitectura de Software  ", " ASW-401 "));

    assertEquals(subjectId, created.id());
    assertEquals("Arquitectura de Software", created.name());
    assertEquals("ASW-401", created.code());
    assertEquals("ACTIVE", created.status());
  }

  @Test
  void softDeleteThrows404WhenSubjectDoesNotExist() throws Exception {
    BearerAuth bearerAuth = mock(BearerAuth.class);
    UUID userId = UUID.randomUUID();
    UUID subjectId = UUID.randomUUID();
    when(bearerAuth.requireUserId("Bearer valid")).thenReturn(userId);

    Connection conn = mock(Connection.class);
    PreparedStatement ps = mock(PreparedStatement.class);
    when(conn.prepareStatement(anyString())).thenReturn(ps);
    when(ps.executeUpdate()).thenReturn(0);

    UserScopedJdbc jdbc = mock(UserScopedJdbc.class);
    when(jdbc.execute(eq(userId), any()))
        .thenAnswer(
            invocation -> {
              UserScopedJdbc.SqlWork<?> work = invocation.getArgument(1);
              return work.apply(conn);
            });

    SubjectController controller = new SubjectController(bearerAuth, jdbc);
    ApiException ex =
        assertThrows(ApiException.class, () -> controller.softDelete("Bearer valid", subjectId));

    assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
  }
}
