# Centralis Keycloak SSO (CENT-247)

Isolated Keycloak configuration providing a minimal SSO realm (`centralis`) without modifying the existing Spring Boot JWT/RBAC authentication flow.

## Files
- `docker-compose.keycloak.yml`: Standalone Keycloak 26.0 container importing the `centralis` realm on boot.
- `centralis-realm.json`: Exported realm containing `USER` and `ADMIN` roles, the `centralis-web` OIDC client, a `testuser` account, and environment-based redirect URIs.
- `.env.keycloak.example`: Template of required runtime environment variables.

## Local Startup
```bash
cp infra/keycloak/.env.keycloak.example infra/keycloak/.env.keycloak
docker compose -f infra/keycloak/docker-compose.keycloak.yml --env-file infra/keycloak/.env.keycloak up -d
```

## Verify Token Issuance
```bash
curl -s -X POST "http://localhost:${KEYCLOAK_PORT:-8180}/realms/centralis/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=centralis-web" \
  -d "grant_type=password" \
  -d "username=testuser" \
  -d "password=<CENTRALIS_TEST_USER_PASSWORD>"
```
A successful response returns a valid JSON payload containing `access_token`, `refresh_token`, and `token_type: "Bearer"`.

## Coexistence with Existing JWT/RBAC
- Current authentication (`/api/v1/auth/**`) and RBAC remain unchanged and remain the primary path for QA/Production until full OIDC cutover.
- When integrating into the main stack (`CENT-244`), override `CENTRALIS_WEB_ORIGIN` with the active environment domain (`https://grupo8qa.programacionwebuce.net` or `https://grupo8prod.programacionwebuce.net`).
- Spring Boot resource-server integration can consume the JWKS endpoint at `/realms/centralis/protocol/openid-connect/certs` alongside existing filters in a future phase.
