# Swagger / OpenAPI & Multi-Protocol Audit (CENT-191)

## 1. Swagger / OpenAPI 3 Verification
- **Dependency:** `org.springdoc:springdoc-openapi-starter-webmvc-ui:2.8.9`
- **Configuration:** `OpenApiConfig.java` registers Bearer JWT authentication (`Authorization: Bearer <token>`).
- **Environment-Aware Protection (`SwaggerSecurityFilter.java`):**
  - **Local / QA (`SWAGGER_PROTECT=false`):** `/swagger-ui.html` and `/v3/api-docs` are openly accessible for developer & QA verification (`OpenApiDocsTest` passes).
  - **Production (`SWAGGER_PROTECT=true`):** Unauthenticated access to `/swagger-ui*` and `/v3/api-docs*` is blocked (`401/403`, verified by `ProductionSwaggerSecurityTest`).

## 2. Multi-Protocol Validation Summary
| Protocol | Endpoint / Contract | Verification |
|---|---|---|
| **REST (JSON / Multipart)** | `/api/auth/**`, `/api/documents/**`, `/api/subjects/**`, `/api/v1/ai/**`, `/api/webhooks/**`, `/api/admin/**` | Tested via Spring Boot `MockMvc` suite & Postman collection (`docs/postman/`). |
| **GraphQL** | `POST /graphql` (`apps/api/src/main/resources/graphql/schema.graphqls`, `CentralisGraphqlController.java`) | Verified by `ProtocolsEndpointTest#executesGraphqlQuotaQueryAndSoftDeleteMutation`. |
| **SOAP (XML)** | `POST /api/soap/quota` (`QuotaSoapEndpoint.java`) | Verified by `ProtocolsEndpointTest#respondsWithSoapXmlEnvelope`. |
| **WebSocket** | `ws://<host>/ws/notifications` (`WebSocketConfig.java`, `NotificationWebSocketHandler.java`) | Broadcasts `DOCUMENT_UPLOADED` and `DOCUMENT_DELETED` events in real time. |
| **gRPC / Contracts** | Shared workspace contract rules (`packages/shared-contracts/src/rules.json`) | Synced on build/test via `npm run sync-contracts`. |
