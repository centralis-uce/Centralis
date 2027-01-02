# Sprint 6 API audit (CENT-239)

## New endpoints in Swagger
| Endpoint | Auth |
|---|---|
| `POST /api/payments/checkout-sessions` | Bearer |
| `GET /api/payments/checkout-sessions/{id}` | Bearer |
| `GET /api/payments/receipts/{id}` | Bearer |
| `POST /api/payments/receipts/{id}/refund` | Bearer |
| `POST /api/payments/webhooks/stripe` | Stripe-Signature |
| `GET /api/activity` | Bearer |

Redis adds no endpoint: it caches `GET /api/documents/quota`.
Also marked as protected: `/api/v1/ai/**` and `/api/ops/**`.

## Checklist
- [x] `mvn test` passes (includes `Sprint6OpenApiTest` and `ProtocolsEndpointTest`)
- [x] Swagger UI loads and `GET /api/activity` works after Authorize
- [x] REST: documents list and quota
- [x] GraphQL and SOAP: covered by `ProtocolsEndpointTest`
- [x] WebSocket `/ws/notifications`: event received after an upload

## Notes
- gRPC exists only as a proof of concept (`apps/api/poc/grpc/centralis_documents.proto`); the API runs no gRPC server.
- The payment webhook has not been called by Stripe yet (no public URL locally).
- PayPal is not implemented.
