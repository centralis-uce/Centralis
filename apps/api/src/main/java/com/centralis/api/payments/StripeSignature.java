package com.centralis.api.payments;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** Verifies the Stripe-Signature header: t=timestamp,v1=hmacSha256(timestamp.payload). */
public final class StripeSignature {

  private static final long TOLERANCE_SECONDS = 300;

  private StripeSignature() {}

  public static boolean isValid(String payload, String header, String secret, long nowSeconds) {
    if (header == null || secret == null || secret.isBlank()) {
      return false;
    }
    String timestamp = null;
    for (String part : header.split(",")) {
      if (part.startsWith("t=")) {
        timestamp = part.substring(2);
      }
    }
    if (timestamp == null || !timestamp.matches("\\d{1,12}")) {
      return false;
    }
    if (Math.abs(nowSeconds - Long.parseLong(timestamp)) > TOLERANCE_SECONDS) {
      return false;
    }
    byte[] expected = sign(timestamp + "." + payload, secret).getBytes(StandardCharsets.UTF_8);
    for (String part : header.split(",")) {
      if (part.startsWith("v1=")
          && MessageDigest.isEqual(expected, part.substring(3).getBytes(StandardCharsets.UTF_8))) {
        return true;
      }
    }
    return false;
  }

  static String sign(String data, String secret) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
    } catch (GeneralSecurityException e) {
      throw new IllegalStateException(e);
    }
  }
}
