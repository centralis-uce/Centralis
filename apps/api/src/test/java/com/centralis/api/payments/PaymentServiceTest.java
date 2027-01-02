package com.centralis.api.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.centralis.api.auth.UserAccount;
import com.centralis.api.auth.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class PaymentServiceTest {

  private final ObjectMapper mapper = new ObjectMapper();

  @Test
  void checkoutPaymentReceiptAndRefund() throws Exception {
    UUID user = UUID.randomUUID();
    UserRepository users = mock(UserRepository.class);
    when(users.findById(user))
        .thenReturn(Optional.of(new UserAccount(user, "a@uce.edu.ec", "A", "x")));
    StripeGateway stripe = mock(StripeGateway.class);
    when(stripe.createSession(any(), anyString(), anyInt()))
        .thenReturn(mapper.readTree("{\"id\":\"cs_test_1\",\"url\":\"https://example\"}"));
    when(stripe.getSession("cs_test_1"))
        .thenReturn(mapper.readTree("{\"payment_status\":\"paid\",\"payment_intent\":\"pi_1\"}"));
    PaymentService service = new PaymentService(new InMemoryPaymentRepository(users), stripe);

    var session = service.checkout(user, "PRO_MONTHLY", "stripe");
    var paid = service.status(user, session.sessionId());
    var refunded = service.refund(user, paid.receiptId());

    assertEquals("COMPLETED", paid.status());
    assertEquals("4.99", refunded.amount());
    assertEquals("REFUNDED", refunded.status());
    verify(stripe).refund("pi_1");
  }

  @Test
  void webhookSignatureIsChecked() {
    String body = "{}";
    String good = "t=1000,v1=" + StripeSignature.sign("1000." + body, "whsec_test");
    assertTrue(StripeSignature.isValid(body, good, "whsec_test", 1000));
    assertFalse(StripeSignature.isValid(body + " ", good, "whsec_test", 1000));
    assertFalse(StripeSignature.isValid(body, good, "whsec_test", 5000));
  }
}
