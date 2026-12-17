# Centralis API (apps/api)

Spring Boot 3 / Java 17 core API for Centralis.

## Run locally (no database)

```bash
cd apps/api
mvn spring-boot:run
```

Listens on `http://localhost:8080` (override with `PORT`). Without a profile,
users and documents are kept in memory.

## Run with PostgreSQL

Start the database from `infra/db` (CENT-47), then:

```bash
SPRING_PROFILES_ACTIVE=postgres \
DB_URL=jdbc:postgresql://localhost:5434/centralis \
DB_USER=centralis_api DB_PASSWORD=<app-password> \
AUTH_TOKEN_SECRET=<at-least-16-characters> \
mvn spring-boot:run
```

The API must connect as the non-superuser role created by `infra/db`, so Row-Level
Security applies. Every request runs in a transaction that sets `app.current_user_id`.

## Endpoints

| Method | Path | Description | Errors |
|---|---|---|---|
| GET | `/actuator/health` | Liveness check | - |
| POST | `/api/auth/register` | Register (returns a bearer token) | 400, 403 non-institutional email, 409 duplicated |
| POST | `/api/auth/login` | Login (returns a bearer token) | 400, 401, 403 |
| POST | `/api/documents` | Upload a PDF (`multipart/form-data`: `file`, optional `title`) | 400 empty, 401, 413 quota or size exceeded, 415 not a PDF |
| GET | `/api/documents` | List the caller's documents | 401 |
| GET | `/api/documents/quota` | Quota usage of the caller | 401 |

Document endpoints need `Authorization: Bearer <token>`. Tokens are HMAC-SHA256 signed
and expire after `AUTH_TOKEN_TTL_MINUTES` (default 720).

Quota (FR-03): 20 documents and 100 MB per user by default. In PostgreSQL mode the limits
live in the `quotas` table; in memory mode they come from `QUOTA_MAX_DOCUMENTS` and
`QUOTA_MAX_BYTES`. A single file may not exceed 25 MB.

## API documentation (Swagger / OpenAPI)

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

Log in or register first, click **Authorize** in Swagger UI and paste the returned `token`
to try the `/api/documents` endpoints. Set `SWAGGER_ENABLED=false` to turn the docs off.

## Configuration (environment variables)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8080` | HTTP port |
| `SWAGGER_ENABLED` | `true` | Serves Swagger UI and the OpenAPI JSON |
| `SPRING_PROFILES_ACTIVE` | (none) | Use `postgres` for the database |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | - | PostgreSQL connection (profile `postgres`) |
| `AUTH_TOKEN_SECRET` | dev value | Token signing secret. Required in profile `postgres` |
| `AUTH_TOKEN_TTL_MINUTES` | `720` | Token lifetime |
| `ALLOWED_EMAIL_DOMAIN` | `uce.edu.ec` | Accepted email domain |
| `STORAGE_DIR` | `./storage` | Where PDFs are saved (mount a volume in Docker) |
| `QUOTA_MAX_DOCUMENTS`, `QUOTA_MAX_BYTES` | `20`, `104857600` | Quota in memory mode |
| `CORS_ALLOWED_ORIGINS` | local web, Capacitor, Tauri | Comma-separated origins, no spaces |

## Tests and build

```bash
mvn test
mvn package   # produces target/centralis-api.jar
```
