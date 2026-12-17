package com.centralis.api.protocols;

import com.centralis.api.auth.BearerAuth;
import com.centralis.api.documents.DocumentService;
import com.centralis.api.documents.QuotaStatus;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Lightweight SOAP 1.1 XML adapter for legacy institutional integrations. */
@RestController
@RequestMapping("/api/soap")
public class QuotaSoapEndpoint {

  private final BearerAuth bearerAuth;
  private final DocumentService documentService;

  public QuotaSoapEndpoint(BearerAuth bearerAuth, DocumentService documentService) {
    this.bearerAuth = bearerAuth;
    this.documentService = documentService;
  }

  @Operation(summary = "SOAP 1.1 XML operation GetQuotaStatus")
  @PostMapping(
      value = "/quota",
      consumes = {MediaType.TEXT_XML_VALUE, MediaType.APPLICATION_XML_VALUE},
      produces = MediaType.TEXT_XML_VALUE)
  public String getQuotaSoap(
      @Parameter(hidden = true) @RequestHeader(value = "Authorization", required = false) String authorization,
      @RequestBody(required = false) String soapEnvelope) {
    UUID userId = bearerAuth.requireUserId(authorization);
    QuotaStatus q = documentService.quota(userId);
    return """
        <?xml version="1.0" encoding="UTF-8"?>
        <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
          <soap:Body>
            <GetQuotaStatusResponse xmlns="http://centralis.uce.edu.ec/soap/quota">
              <userId>%s</userId>
              <maxDocuments>%d</maxDocuments>
              <usedDocuments>%d</usedDocuments>
              <maxBytes>%d</maxBytes>
              <usedBytes>%d</usedBytes>
            </GetQuotaStatusResponse>
          </soap:Body>
        </soap:Envelope>
        """.formatted(userId, q.maxDocuments(), q.usedDocuments(), q.maxBytes(), q.usedBytes());
  }
}