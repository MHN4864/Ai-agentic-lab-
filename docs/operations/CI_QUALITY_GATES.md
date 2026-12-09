# CI and Quality Gates

## GitHub Actions

The CI workflow at `.github/workflows/ci.yml` runs on pull requests and pushes to `main`.

It uses:

- Node.js `22.19.0` from `.nvmrc`.
- pnpm `12.21.0` from `package.json`, activated through Corepack `0.37.0`.
- `pnpm install --frozen-lockfile`.
- PostgreSQL 16 Alpine as an ephemeral CI service.
- `agent_workforce_test` as the dedicated integration-test database.

The workflow runs:

1. Frontend lint: `pnpm lint`.
2. Backend lint: `pnpm backend:lint`.
3. Backend package build and typecheck: `pnpm backend:typecheck`.
4. Root workspace typecheck: `pnpm typecheck`. This generates Next.js route types before running TypeScript. The root check also includes tests that import generated backend package output.
5. Backend build and aggregate test suite: `pnpm backend:test:ci`.
6. Frontend production build: `pnpm build`.

`pnpm backend:test:ci` first requires `DATABASE_TEST_URL` to identify a database ending in `_test` or `test`. It then runs `pnpm backend:test`, so a missing or misnamed test URL cannot silently skip PostgreSQL integration coverage. The integration test also fails if it cannot connect to the configured dedicated database.

## Aggregate test behavior

`pnpm backend:test` builds backend applications and runs these suites:

- API tests.
- Gateway tests.
- Worker tests.
- Database tests.
- Shared contract tests.
- Connector Protocol contract tests.

The dedicated `pnpm contracts:test` command rebuilds and runs both Step 05 contract suites independently. CI uses the aggregate backend test command instead of running `contracts:test` separately to avoid duplicate contract execution.

## Local reproduction

From the repository root:

```powershell
npm install --global corepack@0.37.0
corepack enable
pnpm --version
pnpm install --frozen-lockfile

pnpm lint
pnpm backend:lint
pnpm backend:typecheck
pnpm typecheck
pnpm backend:test
pnpm build
```

For PostgreSQL integration tests:

```powershell
Copy-Item .env.example .env
# Replace local-only credentials and keep DATABASE_TEST_URL uncommented.
docker compose up -d postgres

pnpm backend:test:ci

docker compose down
```

Do not use `docker compose down -v` unless intentionally deleting the persistent local database volume.

The `.env` file is ignored by Git. CI credentials are test-only values and exist only in the workflow job environment and PostgreSQL service.
