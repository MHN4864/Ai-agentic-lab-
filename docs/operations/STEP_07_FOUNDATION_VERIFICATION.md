# Step 07 — M0 Foundation Verification

Status: Verification complete; pending independent owner approval.

## Tested checkout

- Branch: `verify/step-06-ci`
- Commit: `01d8529b09a1bca0cccff6b80b3de2bfd284728c`
- Docker Compose PostgreSQL 16 Alpine
- PostgreSQL container was healthy during live checks

## Environment

- Repository `.nvmrc`: `22.19.0`
- Local Node: `v26.14.0`
- Local npm: `11.21.3`
- Corepack: `0.37.0`
- pnpm: `12.21.0`
- The local run used Node 26.14.0. [Hosted GitHub Actions](https://github.com/MHN4864/Ai-agentic-lab-/actions/runs/48400745003) passed on the same commit using the pinned Node 22.19.0.

## Reproduction commands

Use Node 22.19.0 for reproduction. In a disposable checkout, copy `.env.example` to `.env`, configure local-only credentials, and uncomment `DATABASE_TEST_URL`. Point `DATABASE_URL` at the disposable Compose development database and `DATABASE_TEST_URL` at its separate test database. Keep both URL passwords and ports aligned with the Compose settings. Choose a free host port if 5432 is already in use.

```powershell
npm install --global corepack@0.37.0
corepack enable
pnpm install --frozen-lockfile

docker compose -p step07-verify up -d --wait postgres
docker compose -p step07-verify ps postgres

pnpm lint
pnpm backend:lint
pnpm backend:typecheck
pnpm typecheck
pnpm backend:test:ci
pnpm build

pnpm db:migration:validate
pnpm db:migration:status
pnpm db:migrate
pnpm db:migrate
```

The aggregate test command includes both contract suites. To verify the application role directly, connect to the disposable test database as the application user. The result should identify the application user and test database, show login enabled, and show both privilege flags disabled.

```powershell
'SELECT current_user, current_database(), rolcanlogin, rolsuper, rolbypassrls FROM pg_roles WHERE rolname = current_user;' |
  docker compose -p step07-verify exec -T postgres sh -c 'PGPASSWORD="$APP_DATABASE_PASSWORD" psql -v ON_ERROR_STOP=1 -h 127.0.0.1 -U "$APP_DATABASE_USER" -d "$POSTGRES_TEST_DB"'
```

Run each service start command in its own terminal and stop each service with Ctrl+C after its checks.

```powershell
pnpm backend:start:api
# separate terminal:
curl.exe -i http://127.0.0.1:3001/health
curl.exe -i http://127.0.0.1:3001/ready
curl.exe -i http://127.0.0.1:3001/api/v1
docker compose -p step07-verify stop postgres
curl.exe -i http://127.0.0.1:3001/health
curl.exe -i http://127.0.0.1:3001/ready
docker compose -p step07-verify up -d --wait postgres
```

```powershell
pnpm backend:start:gateway
# separate terminal:
@'
const socket = new WebSocket("ws://127.0.0.1:3002");
socket.addEventListener("open", () => { console.log("opened"); socket.close(1000); });
socket.addEventListener("close", event => {
  console.log("closed", event.code);
  if (event.code !== 1000) process.exitCode = 1;
});
'@ | node --input-type=module
```

```powershell
$env:WORKER_HEALTH_INTERVAL_MS = '1000'
pnpm backend:start:worker
# After Ctrl+C and the stopped log:
Remove-Item Env:WORKER_HEALTH_INTERVAL_MS
docker compose -p step07-verify down
```

## Quality gates

| Check | Actual outcome |
|---|---|
| Frozen pnpm installation | Passed |
| Frontend lint | Passed |
| Backend lint | Passed |
| Backend typecheck | Passed |
| Frontend/root typecheck | Passed |
| Aggregate backend tests | 38 passed, 0 failed, 0 skipped |
| Contract suites | 8 shared + 11 Connector Protocol passed |
| PostgreSQL live integration test | Passed |
| Next.js production build | Passed, 37 routes generated |

## PostgreSQL safeguards

Fresh Compose initialization produced:

- Development database: `agent_workforce_local`, owned by `postgres`.
- Test database: `agent_workforce_test`, owned by `agent_workforce_app`.
- `agent_workforce_app.rolsuper = false`.
- `agent_workforce_app.rolbypassrls = false`.
- `agent_workforce_app.rolcanlogin = true`.

The integration suite used `DATABASE_TEST_URL` for `agent_workforce_test` and reported zero skips.

## Migration verification

No business migration files exist; `db/migrations` contains no SQL migration.

Actual commands/results:

- `pnpm db:migration:validate`: `No migration files found.`
- `pnpm db:migration:status`: `No migration files found.`
- `pnpm db:migrate`: `No pending migrations.`
- Second `pnpm db:migrate`: `No pending migrations.`

Migration runner behavior was additionally exercised by the live PostgreSQL integration suite, including apply, repeat application, status tracking, rollback failure handling and transaction cleanup.

## Runtime verification

### API

With PostgreSQL available:

- `/health`: HTTP 200, healthy.
- `/ready`: HTTP 200, database available.
- `/api/v1`: HTTP 200, `apiVersion: "v1"`.

With PostgreSQL intentionally stopped:

- `/health`: HTTP 200, healthy.
- `/ready`: HTTP 503, database unavailable.
- API startup remained process-responsive; the database warning reported `ECONNREFUSED`.

### Gateway

- Normal entry point listened on `127.0.0.1:3002`.
- A live WebSocket client opened and closed successfully.
- Gateway logs recorded connection established and connection closed.
- SIGINT initiated process shutdown.
- Aggregate gateway tests covered connection handling, malformed JSON and payload limits.

### Worker

- Normal entry point reported `running` and `backgroundJobs: not-configured`.
- A temporary 1-second health interval produced repeated `worker health report` messages.
- SIGINT produced orderly `stopping` and `stopped` shutdown reports.

## Verification boundaries

- The [hosted run](https://github.com/MHN4864/Ai-agentic-lab-/actions/runs/48400745003) verified the pinned toolchain, frozen install, lint, type checks, aggregate tests with live PostgreSQL, and production build on the same commit. The manual runtime and application-role checks are from the local run.
- No business migrations exist yet; migration runner evidence is infrastructure-only.
- OpenClaw runtime verification is scheduled for Step 08.

No Step 08 work or business functionality was implemented.
