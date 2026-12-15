package com.centralis.api.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class SharedContractConfigTest {

  @Autowired private SharedContractConfig sharedContractConfig;

  @Test
  void loadsRulesFromSharedContractsClasspathResource() {
    assertNotNull(sharedContractConfig);
    assertEquals(10485760L, sharedContractConfig.getMaxPdfSizeBytes());
    assertEquals(52428800L, sharedContractConfig.getDefaultUserQuotaBytes());
    assertEquals("v1", sharedContractConfig.getApiVersion());
  }
}
