# Database Infrastructure

## PostgreSQL architecture

Local development uses PostgreSQL 16 Alpine through root `docker-compose.yml`, meeting the PostgreSQL 15+ requirement. The container persists data in the named `postgres_data` volume. PostgreSQL is not started implicitly by the API, and API startup never applies migrations.

The Compose `POSTGRES_USER` is the local bootstrap administrator. A first-start-only initialization script creates a distinct `APP_DATABASE_USER` role for application and migration connections and a separate `POSTGRES_TEST_DB` owned by that app role. The application role is not the PostgreSQL superuser. The local role currently receives database and `public` schema create privileges so explicit development migrations can run; production roles and privileges must be designed separately.

The Gateway and Worker do not connect to PostgreSQL. Only the API currently initializes the shared database package.

## Docker Compose operations

Copy `.env.example` to `.env`, replace local-only passwords, and start PostgreSQL:

```powershell
Copy-Item .env.example .env
docker compose up -d postgres
docker compose ps
docker compose logs -f postgres
docker compose exec postgres sh -c 'psql -U "$APP_DATABASE_USER" -d "$POSTGRES_DB"'
```

Stop while preserving data:

```powershell
docker compose down
```

Reset the local database:

```powershell
docker compose down -v
docker compose up -d postgres
```

**Warning:** `docker compose down -v` deletes the named PostgreSQL volume and all data stored in it. The init script only runs when a fresh data volume is initialized; changing users/passwords requires a deliberate local reset.

## Environment configuration

The application uses a single PostgreSQL connection URL. Set it in `.env`; URL-encode special characters in username/password components. `.env.example` contains disposable local placeholders only.

| Variable | Purpose | Default/requirement |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection URL | Required by API and database CLI |
| `DATABASE_APPLICATION_NAME` | PostgreSQL `application_name` | `agent-workforce-api` |
| `DATABASE_POOL_MAX` | Maximum connections in the pool | `10` |
| `DATABASE_CONNECTION_TIMEOUT_MS` | Connection acquisition timeout | `5000` |
| `DATABASE_IDLE_TIMEOUT_MS` | Idle connection timeout | `30000` |
| `DATABASE_TEST_URL` | Isolated test database URL | Optional; name must end in `_test` or `test` |
| `MIGRATIONS_DIR` | Override migration directory for direct CLI use | `db/migrations` |
| `SEEDS_DIR` | Override seed directory for direct CLI use | `db/seeds` |

API, Gateway, and Worker also validate their own process settings in `packages/config`. The Node entrypoints load the root `.env` file if present. Configuration errors identify invalid keys and constraints but do not print the URL or password.

## Database package

`packages/db` provides:

- a singleton PostgreSQL connection pool with maximum size, connection timeout, idle timeout, and application name;
- safe pool error logging using error codes only;
- connectivity verification that returns a boolean and does not expose database exceptions to API clients;
- parameterized query helpers with generic result rows;
- transaction support with `BEGIN`, `COMMIT`, rollback on failure, and connection release;
- explicit pool shutdown.

Only the API consumes this package in Step 04. There is no ORM or business repository layer.

## Migration architecture

Migrations are sequentially numbered SQL files named `NNN_description.sql` and live in `db/migrations/`. The runner validates filename format, unique versions, and sequence gaps, then applies files in deterministic order.

The runner creates `schema_migrations` if missing. It records version, name, and application timestamp only after a migration succeeds. An advisory lock prevents concurrent migration runners from applying the same sequence. Each ordinary migration and its tracking insert run in a transaction; a failed migration is rolled back and is not recorded.

For exceptional statements that PostgreSQL disallows in a transaction, the first line may be `-- migrate:transaction=false`. Such a migration runs without a transaction and is recorded only after the SQL succeeds. If the SQL succeeds but the tracking insert fails, it may run again; document and design these migrations to be safely recoverable. Arbitrary SQL rollback is not offered.

Commands:

```powershell
corepack pnpm db:migration:validate
corepack pnpm db:migration:status
corepack pnpm db:migrate
```

There are currently no business migrations. The migration runner creates only its infrastructure tracking table.

## Seeds

Seed SQL is kept separately under `db/seeds/` and uses the same numbered filename convention. `corepack pnpm db:seed` runs files in deterministic order, each transactionally, and only when `NODE_ENV=development` and the database URL resolves to a loopback host. Production and test environments and non-local hosts are refused. There are no seed files and no example business records yet.

Seeds should be idempotent where practical. The runner does not reverse seeds or track their status.

## Testing

Run unit and infrastructure tests:

```powershell
corepack pnpm backend:test
```

PostgreSQL integration tests use `DATABASE_TEST_URL` and refuse to run unless its database name ends in `_test` or `test`. The Compose initialization creates the isolated local test database configured by `POSTGRES_TEST_DB`. Optionally set `DATABASE_TEST_URL` in `.env`; `backend:test` loads it automatically. The tests create uniquely named temporary database objects and remove them; they never drop a database or clear unrelated tables.

Without a configured isolated test database, PostgreSQL integration tests are skipped and must not be reported as passed against PostgreSQL.

## API readiness

- `GET /health` reports that the API process is responsive without checking PostgreSQL.
- `GET /ready` runs `SELECT 1`; it returns `200` and `database: available` when successful, or `503` and `database: unavailable` when PostgreSQL cannot be reached.
- API startup validates database configuration and initializes the pool. A connectivity failure does not stop the HTTP server, so health remains observable; readiness stays false.
- Migrations are never run automatically at startup.

## Backup, restore, and limitations

The local named volume protects data against container restarts, not disk loss. Back up persistent or production databases with PostgreSQL-supported logical or physical backup tools, verify restore procedures, encrypt backups, and define retention before production use. Local Compose is not a production deployment configuration.

No platform/business schema, organization or user table, authentication, RLS policy, tenant authorization, production database role strategy, database observability, or automated backup is implemented. Future schema work must include organization-scoped foreign keys and indexes, least-privilege roles, verified tenant context, RLS policies and cross-tenant integration tests. RLS is intentionally deferred.
