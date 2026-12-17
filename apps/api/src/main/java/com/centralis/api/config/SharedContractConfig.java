package com.centralis.api.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;

@Component
public class SharedContractConfig {

    private long maxPdfSizeBytes = 10485760L;
    private long defaultUserQuotaBytes = 52428800L;
    private String apiVersion = "v1";

    @PostConstruct
    public void loadContracts() {
        try {
            ClassPathResource resource = new ClassPathResource("contracts/rules.json");
            if (resource.exists()) {
                ObjectMapper mapper = new ObjectMapper();
                try (InputStream is = resource.getInputStream()) {
                    JsonNode root = mapper.readTree(is);
                    if (root.has("maxPdfSizeBytes")) {
                        this.maxPdfSizeBytes = root.get("maxPdfSizeBytes").asLong();
                    }
                    if (root.has("defaultUserQuotaBytes")) {
                        this.defaultUserQuotaBytes = root.get("defaultUserQuotaBytes").asLong();
                    }
                    if (root.has("apiVersion")) {
                        this.apiVersion = root.get("apiVersion").asText();
                    }
                }
            }
        } catch (Exception e) {
            throw new IllegalStateException("Failed to load @centralis/shared-contracts rules.json", e);
        }
    }

    public long getMaxPdfSizeBytes() {
        return maxPdfSizeBytes;
    }

    public long getDefaultUserQuotaBytes() {
        return defaultUserQuotaBytes;
    }

    public String getApiVersion() {
        return apiVersion;
    }
}
