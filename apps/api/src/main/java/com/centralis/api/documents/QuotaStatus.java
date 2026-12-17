package com.centralis.api.documents;

public record QuotaStatus(
    long maxDocuments, long usedDocuments, long maxBytes, long usedBytes) {}
