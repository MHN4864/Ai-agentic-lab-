# Monorepo Structure

This repository is a pnpm workspace. The existing Next.js frontend remains in the repository root and is not moved or renamed.

## Workspace layout

```text
.
├── apps/
│   ├── api/
│   ├── gateway/
│   └── worker/
├── db/
│   ├── migrations/
│   └── seeds/
├── docs/
│   ├── architecture/
│   ├── onboarding/
│   ├── api/
│   └── operations/
├── packages/
│   ├── shared/
│   ├── config/
│   ├── db/
│   ├── connector-protocol/
│   └── openclaw-adapter/
├── tests/
│   ├── integration/
│   ├── contracts/
│   └── e2e/
└── src/                    # Existing Next.js frontend
```

Root frontend commands remain the package scripts in `package.json`. Backend applications and packages have independent package manifests and strict TypeScript configurations. Workspace dependencies use the `workspace:*` protocol.

## Applications

### API

The `apps/api` package provides a Fastify service foundation with process health and database readiness endpoints. It is the designated home for REST endpoints and server-side domain operations, including:

- authentication and organization context;
- organization, workspace, member, and permission operations;
- projects and tasks;
- agent registry and agent configuration;
- usage and analytics reads;
- reviews and governance.

Authentication and business endpoints are not implemented. PostgreSQL configuration and connectivity readiness are implemented; no business schema or data access layer exists.

### Gateway

The `apps/gateway` package provides an independent WebSocket server foundation and is the designated home for connector sessions and SaaS gateway communication, including:

- connector authentication;
- tenant-scoped WebSocket connection lifecycle;
- heartbeats and presence;
- event and telemetry ingestion;
- task delivery;
- execution status and communication.

Connection lifecycle logging, payload limits, and malformed-message handling are implemented. Connector authentication and the SaaS protocol are not.

The gateway does not implement or replace OpenClaw's own gateway protocol. OpenClaw is a future customer-side adapter concern behind the versioned SaaS connector protocol.

### Worker

The `apps/worker` package provides an independent process foundation and is the designated home for background and scheduled work, including:

- background job processing;
- presence monitoring;
- usage aggregation;
- maintenance and cleanup.

Startup, health logging, and graceful shutdown are implemented. There is no queue or business job processing.

## Shared packages

### `@agent-workforce/shared`

Common application types, stable enums, utility functions, and framework-neutral domain primitives.

### `@agent-workforce/config`

Shared Zod environment schemas, parsing, and validation-error formatting for the applications and database package.

### `@agent-workforce/db`

PostgreSQL connection pooling, health verification, parameterized query and transaction helpers, and explicit SQL migration/seed runners. No business schema, tenant/RLS context, or repository layer is implemented yet.

### `@agent-workforce/connector-protocol`

The versioned SaaS connector protocol shared by the gateway and customer-side integrations. It remains framework-neutral and must distinguish connectivity, availability, task, execution, deliverable, and review states.

### `@agent-workforce/openclaw-adapter`

A future customer-side adapter for official OpenClaw packages or APIs. It must translate OpenClaw-specific concepts into the SaaS connector protocol and must not become the core protocol or gateway implementation.

## Package conventions

- Package manager: pnpm.
- Node.js: 22.19.0 or newer.
- TypeScript: strict mode.
- Source location: `src/` within each application or package.
- Future build output: `dist/`, excluded from source control and TypeScript source scans.
- Environment files: use `.env` for local values and `.env.example` for documented variable names. Never commit secrets.
- Imports: use package names for workspace dependencies and `@/` only within the existing Next.js frontend.
- Workspace dependencies: use `workspace:*`.
- External runtime and database dependencies: declare only in the package that directly uses them.
- Fastify, WebSocket libraries, and the PostgreSQL driver are installed in the packages that use them. Queue packages and OpenClaw SDK dependencies remain deferred.

## Development and build boundaries

The root package retains the existing `dev`, `build`, `start`, `lint`, and `typecheck` scripts. The workspace-level scripts discover all registered applications and packages:

- `pnpm workspace:build`
- `pnpm workspace:typecheck`
- `pnpm workspace:lint`

The API, Gateway, and Worker have executable infrastructure foundations. Database pool, transaction, migration, and seed tooling are implemented without business schema. No connector protocol, OpenClaw adapter, queue, or business job behavior is implemented.
