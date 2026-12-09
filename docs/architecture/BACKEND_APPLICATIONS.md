# Backend Application Foundations

## Overview

Step 03 establishes three independent executable infrastructure processes. It does not implement authentication, persistence, connector registration, task dispatch, execution management, or background jobs.

## API

Location: `apps/api`

Technology: Node.js, TypeScript, and Fastify.

Entrypoints:

- Development: `corepack pnpm backend:dev:api`
- Build: `corepack pnpm backend:build`
- Production start: `corepack pnpm backend:start:api`

The API exposes:

- `GET /health` - basic process health.
- `GET /ready` - initialization and PostgreSQL connectivity readiness. Returns `503` and `database: unavailable` when the configured database cannot be reached.
- `GET /api/v1` - API name and version metadata.

The server uses Fastify native structured logging, redacts authorization/cookie/secret fields, generates request IDs, applies a configured body limit, and emits consistent JSON error responses. Production responses omit internal stack traces. `SIGINT` and `SIGTERM` close the server and database pool gracefully.

The API initializes a shared PostgreSQL pool from validated `DATABASE_URL` configuration. A database connection failure does not prevent the HTTP listener from starting: `/health` remains process-only and `/ready` reports the database as unavailable. Migrations are explicit commands and are never run on API startup.

## Gateway

Location: `apps/gateway`

Technology: Node.js, TypeScript, and `ws`.

Entrypoints:

- Development: `corepack pnpm backend:dev:gateway`
- Production start: `corepack pnpm backend:start:gateway`

The gateway creates a WebSocket server, assigns a random connection ID to every socket, tracks active connections, logs establishment and closure, rejects malformed JSON, and enforces a configurable maximum payload. Shutdown closes active sockets and then the WebSocket server.

The gateway does not authenticate connectors, implement the SaaS connector protocol, dispatch tasks, track heartbeats, or connect to customer OpenClaw processes.

## Worker

Location: `apps/worker`

Technology: Node.js and TypeScript.

Entrypoints:

- Development: `corepack pnpm backend:dev:worker`
- Production start: `corepack pnpm backend:start:worker`

The worker has a start/stop runtime, structured startup and health logs, graceful signal handling, uncaught-exception handling, and unhandled-rejection handling. It has no queue, scheduled job, business job, or simulated execution.

## Configuration

`packages/config` uses Zod for application-specific schemas. Missing values use explicit defaults where allowed; invalid values produce key-scoped validation errors without printing secrets.

Environment variables:

| Variable | Application | Default |
|---|---|---:|
| `NODE_ENV` | All | `development` |
| `API_HOST` | API | `127.0.0.1` |
| `API_PORT` | API | `3001` |
| `API_BODY_LIMIT_BYTES` | API | `1048576` |
| `API_LOG_LEVEL` | API | `info` |
| `GATEWAY_HOST` | Gateway | `127.0.0.1` |
| `GATEWAY_PORT` | Gateway | `3002` |
| `GATEWAY_MAX_MESSAGE_BYTES` | Gateway | `262144` |
| `GATEWAY_LOG_LEVEL` | Gateway | `info` |
| `WORKER_LOG_LEVEL` | Worker | `info` |
| `WORKER_HEALTH_INTERVAL_MS` | Worker | `30000` |
| `WORKER_SHUTDOWN_TIMEOUT_MS` | Worker | `10000` |
| `DATABASE_URL` | API and database CLI | Required PostgreSQL URL |
| `DATABASE_APPLICATION_NAME` | API and database CLI | `agent-workforce-api` |
| `DATABASE_POOL_MAX` | API and database CLI | `10` |
| `DATABASE_CONNECTION_TIMEOUT_MS` | API and database CLI | `5000` |
| `DATABASE_IDLE_TIMEOUT_MS` | API and database CLI | `30000` |

Copy `.env.example` to `.env` for local development and replace its placeholder
passwords. Never commit real secrets.
PostgreSQL Compose settings, migration and seed commands, and the optional test
database are documented in [DATABASE_INFRASTRUCTURE.md](./DATABASE_INFRASTRUCTURE.md).

## Logging

- API uses Fastify native structured JSON logging and request/response correlation.
- Gateway and worker use Pino through `@agent-workforce/shared`.
- Development uses human-readable Pino pretty output where available; production and tests use structured JSON or the configured level.
- Logs include application identity and environment.
- Secrets are never intentionally logged. Authorization and credential-like fields are redacted at the API boundary.

## Build and test commands

```powershell
corepack pnpm backend:typecheck
corepack pnpm backend:lint
corepack pnpm backend:build
corepack pnpm backend:test
corepack pnpm backend:test:api
corepack pnpm backend:test:gateway
corepack pnpm backend:test:worker
corepack pnpm build
```

The API requires valid database connection configuration; PostgreSQL may be unavailable while the HTTP health endpoint remains available. No queue, connector, or external service is required.
