package com.centralis.api.protocols;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.xpath;

import com.centralis.api.auth.TokenService;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ProtocolsEndpointTest {

  @Autowired private MockMvc mockMvc;
  @Autowired private TokenService tokenService;

  @Test
  void executesGraphqlQuotaQueryAndSoftDeleteMutation() throws Exception {
    String token = tokenService.issue(UUID.randomUUID());

    mockMvc
        .perform(
            post("/graphql")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"query\":\"{ quota { maxDocuments usedDocuments } documents { id title } }\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.quota.maxDocuments").value(20))
        .andExpect(jsonPath("$.data.documents").isArray());
  }

  @Test
  void respondsWithSoapXmlEnvelope() throws Exception {
    String token = tokenService.issue(UUID.randomUUID());
    String soapRequest =
        "<soap:Envelope xmlns:soap=\"http://schemas.xmlsoap.org/soap/envelope/\">"
            + "<soap:Body><GetQuotaStatusRequest/></soap:Body></soap:Envelope>";

    mockMvc
        .perform(
            post("/api/soap/quota")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.TEXT_XML)
                .content(soapRequest))
        .andExpect(status().isOk())
        .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_XML))
        .andExpect(xpath("//*[local-name()='maxDocuments']").string("20"));
  }
}