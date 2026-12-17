# Database (infra/db) - CENT-47

PostgreSQL schema and Row-Level Security (RLS) for Centralis.

## Files

| File | Purpose |
|---|---|
| `init/001_schema.sql` | Tables `users`, `subjects`, `documents`, `quotas`, indexes, default-quota trigger |
| `init/002_roles_rls.sql` | `centralis_app` role, `register_user` / `find_user_for_login` functions, RLS policies |
| `init/003_app_login.sh` | Creates the LOGIN role the API uses (from `APP_DB_USER` / `APP_DB_PASSWORD`) |
| `tests/rls_check.sql` | Isolation test (rolled back at the end) |
| `docker-compose.db-test.yml` | Local database to try everything |

Scripts in `init/` run in alphabetical order, only on the first start of an empty data volume.

## Try it locally

```bash
cd infra/db
export DB_ADMIN_PASSWORD=<any-local-password> DB_APP_PASSWORD=<another-local-password>
docker compose -f docker-compose.db-test.yml up -d
docker exec -i centralis-db-test psql -U postgres -d centralis -v ON_ERROR_STOP=1 < tests/rls_check.sql
```

Expected: five `NOTICE: PASS ...` lines. Reset with
`docker compose -f docker-compose.db-test.yml down -v`.

## How the API must use it

- Connect as `APP_DB_USER` (never as `postgres`: superusers and table owners bypass RLS).
- At the start of every transaction, run
  `SELECT set_config('app.current_user_id', '<user uuid>', true);`
- Register with `SELECT register_user(email, full_name, password_hash)` and
  log in with `SELECT * FROM find_user_for_login(email)`.
- Without a current user, queries return no rows.

## For the compose owner (CENT-51)

The Postgres service must mount `infra/db/init` at `/docker-entrypoint-initdb.d` and
receive `APP_DB_USER` and `APP_DB_PASSWORD` as environment variables.
