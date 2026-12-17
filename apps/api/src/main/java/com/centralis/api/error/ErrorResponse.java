package com.centralis.api.error;

/** Uniform JSON body for every error returned by the API. */
public record ErrorResponse(int status, String error, String message) {}
