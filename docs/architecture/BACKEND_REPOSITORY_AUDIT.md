# Backend Repository Audit

**Audit scope:** repository state for M0 - Backend Foundations  
**Date:** 2026-12-03  
**Restrictions honored:** no backend code, migration, SQL, dependency, or frontend changes were made.

## Executive Summary

The repository is currently a frontend demonstration platform built around Next.js App Router. It contains a substantial, typed UI for organizations, agents, projects, tasks, reviews, executions, monitoring, analytics, usage, governance, integrations, members, teams, and settings. Most domain mutations are held in React contexts and reset on reload.

The proposed backend architecture cannot yet be implemented against a checked-in database or application foundation. The repository does not contain:

- `001_init.sql` or another visible SQL migration;
- A Fastify API application;
- A WebSocket agent gateway;
- A background worker;
- Shared packages for protocol, adapters, database access, configuration, or common types;
- PostgreSQL or RLS configuration;
- Authentication/session implementation;
- API route handlers or server-side data access;
- Environment templates;
- Container/deployment infrastructure;
- Automated tests or a test runner.

**Overall readiness:** **Not ready for M0 implementation yet.** The frontend is mature enough to define integration contracts, but M0 should begin with repository structure, infrastructure, schema/design, and authentication decisions rather than immediately implementing domain endpoints.

## 1. Existing Repository Architecture

### Application shape

The repository is a single Next.js application rather than a pnpm monorepo. The root package is named `agent-workforce` and uses Next.js 16.4.6, React 19.3.0, and TypeScript 5.

The source layout is:

- `src/app/`: App Router pages and layouts.
- `src/app/(public)/`: public authentication and organization-onboarding demonstrations.
- `src/app/(workspace)/`: workspace routes and shared provider composition.
- `src/components/app-shell/`: navigation and application shell.
- `src/components/layout/`: page and section containers.
- `src/components/ui/`: reusable UI primitives.
- `src/features/<feature>/`: typed feature types, demo data, React contexts, and presentation.
- `src/config/navigation.ts`: workspace navigation configuration.
- `src/lib/`: shared utilities.

The workspace provider chain is currently:

`ProjectsProvider -> WorkforceDirectoryProvider -> GovernanceProvider -> TasksProvider -> ReviewsProvider -> IntegrationProvider -> SettingsProvider -> AppShell`

This nesting adds coupling across feature contexts. For example, tasks depend on projects and workforce members, settings depends on workforce directory records, and workforce member updates synchronize project owner names. These relationships are useful domain clues but are not server-authoritative.

### Package and build setup

Confirmed package setup:

- `package.json` scripts: `dev`, `build`, `start`, `lint`.
- pnpm lockfile is present: `pnpm-lock.yaml`.
- npm lockfile is also present: `package-lock.json`.
- TypeScript uses strict mode and no emission.
- ESLint uses Next.js core-web-vitals and TypeScript configurations.
- Next.js uses Turbopack configuration in `next.config.ts`.
- Tailwind CSS 4.3 is installed.
- shadcn-style/Base UI, Lucide, and Recharts are present.

There is no dedicated test script or test framework configuration. The repository's only package-level verification is lint, TypeScript, build, and manually reported browser checks.

The package manifests should be reconciled before backend workspace setup: the repository contains both pnpm and npm lockfiles, while package metadata in `package-lock.json` also appears stale relative to `package.json` (for example, it does not reflect the Recharts entry visible in `package.json`). M0 should select one package manager and remove or synchronize the duplicate lockfile.

### Missing infrastructure

Confirmed missing items include:

- `.env.example` or equivalent environment documentation;
- Database connection configuration;
- Fastify or another API server dependency;
- PostgreSQL client/migration tooling;
- WebSocket server support;
- Queue/job infrastructure;
- Worker process configuration;
- Docker Compose or container definitions;
- Deployment configuration beyond the Next.js app;
- Observability/tracing infrastructure;
- Test configuration and test suites;
- CI workflow configuration.

## 2. Frontend Implementation Status

### Completed or usable demonstrations

| Area | Status | Data source |
|---|---|---|
| Application shell/navigation | Implemented responsive shell and public/workspace layouts | Static configuration and React state |
| Authentication/onboarding UI | Implemented demo validation and navigation | Local component state only |
| Overview | Implemented typed dashboard and cross-feature sample metrics | Static feature demo data |
| Agent registry/details | Implemented search, filter, profiles, and unknown-ID states | Static agent demo data |
| Universal agent onboarding | Implemented four-step demo wizard | Local React context |
| Projects | Implemented registry/create/edit/detail/collaboration routes | React context with static seed data |
| Tasks | Implemented registry/create/edit/detail/assignment routes | React context with static seed data |
| Reviews | Implemented submission and review decision workflows | React context with static seed data |
| Executions | Implemented registry/detail/observability displays | Static execution demo data |
| Monitoring | Implemented agent health/activity/attention displays | Static and derived demo data |
| Analytics | Implemented charts, filters, metrics, and accessible data tables | Derived static demo data |
| Usage/costs | Implemented usage views and execution-linked breakdowns | Derived execution sample fields |
| Members/teams | Implemented shared directory, create/edit, and team flows | Shared React context with static seed data |
| Governance | Implemented role, permission, policy, and audit demonstrations | React context with static seed data |
| Integrations | Implemented catalogue/detail/simulated connection workflows | React context with static seed data |
| Workspace settings | Implemented settings routes and session preferences | React context |
| Billing | Not implemented | Not present |

### Frontend data model

Feature-specific types and demo data are separated in `src/features/<feature>/`. Several features are genuinely shared:

- projects, tasks, executions, reviews, and agent records reference stable IDs;
- tasks reference projects and either human members or agents;
- reviews reference tasks, projects, agents, and members;
- governance activity references existing entity IDs;
- usage records are derived from execution records;
- settings access reuses the workforce member directory;
- integrations use an independent in-memory provider.

This separation is a good basis for API DTO modeling, but there is no canonical server-side entity layer and no persistence. Static demo data should not be copied into the backend blindly: it must be replaced or imported deliberately as seed data.

## 3. Database Schema Assessment

### Confirmed result

The requested existing `001_init.sql` file was not found anywhere in the checked repository or the available repository archive. No other `.sql` file was found.

Consequently, this audit cannot report the actual contents of a database migration. It also cannot confirm that an intended organization, agent, connector, task, execution, usage, or review schema exists outside the frontend source.

The SQL findings below are therefore **missing-confirmation findings**, not assessments of an existing migration.

### Missing database structures

No checked-in SQL definitions were found for:

- organizations/workspaces;
- organization memberships;
- users or human identities;
- roles and permissions;
- teams;
- agents;
- agent capabilities;
- connectors;
- connector configurations;
- connection credentials or secrets references;
- projects;
- tasks and task assignments;
- task activity;
- executions;
- execution events/log spans;
- usage/telemetry;
- reviews and approval decisions;
- integrations;
- policies and policy assignments;
- audit events;
- workspace settings;
- billing/subscription records.

### Required SQL work to establish

Before or during M0, a reviewed migration must establish the foundation for:

1. Organizations/workspaces and membership relationships.
2. Users and organization membership, with an external identity-provider ID field.
3. Role definitions and least-privilege permission assignments if governance is to become real.
4. Tenant-scoped projects, tasks, agents, executions, reviews, integrations, settings, and audit records.
5. Stable UUIDs or another non-guessable tenant-safe primary-key strategy.
6. Organization ID on every tenant-owned table, with foreign keys back to organizations.
7. Explicit indexes for organization ID and common lookup/filter combinations.
8. RLS policies based on a trusted session context, not frontend state.
9. Updated timestamps and soft-delete/archive conventions that match the product's behavior.
10. Idempotency keys for execution events, telemetry ingestion, gateway events, and external job delivery.
11. Append-only or controlled audit-event structures with actor, resource, category, outcome, and timestamp.
12. Secret storage that references secret-manager or encrypted secret identifiers; never plaintext provider credentials.

### RLS and tenant isolation

No RLS policy or `ENABLE ROW LEVEL SECURITY` statement could be inspected because no SQL exists. RLS must not be added as a frontend-only concept.

M0 should use a database role/context pattern where every request sets or proves:

- a verified organization/workspace ID;
- a verified user/member ID;
- a server-authoritative role or permission context.

The API and worker must use separate database roles or connection contexts where appropriate. RLS should be a defense in depth, not a substitute for API authorization.

## 4. Connector and Protocol Assessment

No connector registration, authentication, WebSocket, gateway, agent discovery, event handling, execution control, usage report, or shared protocol implementation was found.

The onboarding UI explicitly says integration details are optional and verification is simulated. It has no production protocol to reuse.

The integrations module similarly contains demo catalogue entries and simulated connect/disconnect workflows. It must not be treated as evidence of provider compatibility or credential support.

### Reusable frontend concepts

The backend can reuse the frontend's conceptual boundaries:

- `agent`, `framework`, `provider`, `deployment`, and `capabilities` are metadata;
- connectivity, execution state, availability, task status, review status, and approval state are independent dimensions;
- assignments do not imply acceptance or execution;
- execution completion does not imply human approval;
- missing telemetry must remain unavailable rather than becoming zero.

### Components that require development

The following are not reusable implementation components:

- a connector protocol;
- gateway authentication;
- tenant-scoped agent registration;
- capability discovery;
- signed or authenticated agent/gateway events;
- WebSocket session lifecycle;
- heartbeats and stale-agent detection;
- execution dispatch and acknowledgement;
- execution event/trace ingestion;
- cancel/time-out semantics;
- usage and cost ingestion;
- integration credential management;
- external-provider connector implementations;
- secret rotation.

## 5. Backend Architecture Compatibility

The proposed architecture is compatible with the product concept, but the repository does not provide an existing workspace that can host it.

### Proposed applications

| Application | Compatibility | Required M0 foundation |
|---|---|---|
| Fastify API | Suitable for a typed Node.js REST backend | Workspace package, server config, auth, validation, RLS context, route modules |
| Agent Gateway | Suitable for an agent protocol boundary | WebSocket library choice, protocol package, authentication, origin/tenant validation |
| Worker | Appropriate for asynchronous processing | Queue choice, job schema, retry/idempotency, database role, graceful shutdown |
| PostgreSQL | Appropriate for relational tenant data | Migration runner, RLS design, connection pools, backup/runtime config |

### Proposed shared packages

The proposed `connector-protocol`, `openclaw-adapter`, `db`, `shared`, and `config` packages are architecturally reasonable, but the repository does not currently implement pnpm workspaces or package boundaries. The `pnpm-workspace.yaml` exists but contains only package-manager policy, not a workspace package list.

Recommended M0 packages:

- `packages/shared`: small base types, enums, result/errors, and tenant/request models;
- `packages/config`: environment parsing and application configuration;
- `packages/db`: schema/migration tooling, connection pool, and typed repositories;
- `packages/connector-protocol`: versioned JSON/WebSocket protocol types and validation;
- `packages/openclaw-adapter`: added only after protocol requirements are defined, not in M0 merely as a catalog adapter.

Do not create an `openclaw`-specific core. It should be an adapter behind framework-neutral protocol interfaces.

### Technical risks

1. **Tenant isolation is not implemented.** Frontend route visibility is not security.
2. **Authentication is absent.** Public demo forms cannot become identity providers.
3. **No schema source exists.** 001_init.sql was referenced in the request but is missing from the repository.
4. **React contexts would become stale or inconsistent if API calls are added without server-state invalidation.** TanStack Query is not installed.
5. **No transaction or concurrency model exists.** Reviews, assignments, execution state, and usage ingestion need server-side transitions.
6. **No secrets model exists.** Integration configurations should never include raw credentials in general API payloads or browser state.
7. **No automated test setup exists.** Backend authorization, RLS, migrations, protocol validation, and idempotency cannot be adequately verified without tests.
8. **Monorepo/dependency policy is incomplete.** Multiple lockfiles and no workspace package declarations conflict with a clean multi-app setup.
9. **The frontend has feature-local demo data with different canonicality.** Backend DTOs must define canonical relationships rather than mirror every context.
10. **No deployment/observability contract exists.** Health checks, structured logs, tracing, job metrics, and database readiness are all absent.

## 6. Frontend-to-Backend Integration Map

### Authentication and workspace

- Current status: demo sign-in, sign-up, reset, organization setup, and invitation routes.
- Data source: local React state and navigation.
- Expected backend:
  - identity/session provider integration;
  - organization/workspace CRUD;
  - membership and invitation APIs;
  - current-user/workspace context;
  - logout/session reset.
- Dependencies: identity provider, organizations, memberships, roles, RLS.

### Members and teams

- Current status: shared in-memory members and teams with create/edit and relationship synchronization.
- Data source: React workforce directory context.
- Expected backend:
  - `GET/POST/PATCH/DELETE /organizations/{orgId}/members`;
  - `GET/POST/PATCH /organizations/{orgId}/teams`;
  - membership/invitation lifecycle;
  - team membership and lead relationships.
- Dependencies: auth, organizations, users, governance roles.

### Agents

- Current status: static registry/detail and an in-memory onboarding draft.
- Data source: agent demo data and wizard context.
- Expected backend:
  - agent CRUD and lifecycle;
  - capability registration;
  - agent status/availability/telemetry;
  - onboarding enrollment and secrets references.
- Dependencies: organizations, members, connectors/gateway, usage, executions.

### Projects

- Current status: in-memory project CRUD and collaboration tabs.
- Data source: ProjectsContext.
- Expected backend:
  - organization-scoped project CRUD;
  - project member/agent relationships;
  - activity events;
  - project settings and work views.
- Dependencies: organizations, members, agents, tasks.

### Tasks and assignment

- Current status: in-memory task CRUD and assignment history.
- Data source: TasksContext.
- Expected backend:
  - task CRUD and state transitions;
  - assignment and collaborator APIs;
  - assignment history;
  - readiness and due-date derived fields.
- Dependencies: projects, members, agents, governance, executions.

### Reviews and approvals

- Current status: demo deliverable submission and human decision workflows.
- Data source: ReviewsContext and static demo data.
- Expected backend:
  - review/deliverable APIs;
  - approval/rejection state transitions;
  - human actor identity;
  - task/execution state synchronization;
  - attachment metadata if uploads are later added.
- Dependencies: tasks, executions, members, projects, audit.

### Executions and monitoring

- Current status: static registry, timelines, traces, metrics, and derived monitoring states.
- Data source: execution demo data and static monitoring data.
- Expected backend:
  - execution create/dispatch/acknowledge/cancel APIs;
  - gateway event ingestion;
  - execution state and event timeline;
  - heartbeat/stale-state management;
  - trace/metrics ingestion.
- Dependencies: gateway, agents, tasks, projects, workers, usage, audit.

### Analytics

- Current status: derived charts and tables from static task/execution/review data.
- Data source: feature demo data and derived frontend calculations.
- Expected backend:
  - aggregate/read APIs;
  - aggregation or materialized views;
  - filtered historical metrics;
  - previous-period comparison support.
- Dependencies: executions, tasks, reviews, usage, projects.

### Usage and costs

- Current status: execution-derived token/cost estimates.
- Data source: static execution fields and timeline events.
- Expected backend:
  - usage ingestion;
  - model/provider accounting records;
  - aggregation APIs;
  - cost/budget later.
- Dependencies: executions, agents, projects, gateway/worker, billing.

### Governance

- Current status: demo roles, assignments, permission matrix, policies, and audit activity.
- Data source: GovernanceContext and static demo data.
- Expected backend:
  - workspace role and permission definitions;
  - role assignments;
  - policy records and status;
  - authorization enforcement;
  - append-only audit events.
- Dependencies: organizations, memberships, all organization-scoped resources.

### Integrations

- Current status: demo catalogue and simulated connection workflow.
- Data source: IntegrationContext.
- Expected backend:
  - provider catalogue;
  - integration configuration;
  - OAuth/secret-reference abstraction;
  - connection status and health;
  - provider-specific adapters.
- Dependencies: secrets, organizations, worker/gateway, audit.

### Workspace settings

- Current status: in-memory general, preference, default, notification, appearance, access, and danger-zone settings.
- Data source: SettingsContext.
- Expected backend:
  - organization/workspace settings;
  - notification preferences;
  - future agent defaults;
  - archive/delete lifecycle policy.
- Dependencies: organizations, members, governance, notifications.

## 7. Identified Technical Risks

### Confirmed risks

- No database migration or SQL foundation exists in this repository.
- No backend application exists.
- No authentication or authorization exists.
- No RLS can be verified.
- No real API integration exists; every mutation is local or static.
- No real-time gateway or telemetry pipeline exists.
- No secret or credential management exists.
- The frontend feature contexts are independent in-memory stores and are not a data synchronization strategy.
- React state mutations are not idempotent or concurrency controlled.
- No automated tests exist.
- No environment or deployment configuration exists.
- There are duplicate package-manager lockfiles and no backend monorepo workspace declaration.
- The README and CONTEXT descriptions contain historical verification claims that are not evidence of fresh backend readiness.

### Product-boundary risks

- Frontend `Demo`/`Simulated` labels must not become production wording accidentally.
- Governance policy status must remain configuration until real enforcement is implemented.
- Assignment must remain distinct from acceptance and execution.
- Execution completion must remain distinct from review approval.
- Agent framework names must remain metadata, not core authorization or routing assumptions.
- Missing telemetry must remain unavailable and must not be coerced into zero.

## 8. Missing Infrastructure

M0 infrastructure decisions are needed for:

- package/workspace layout;
- PostgreSQL instance and migration workflow;
- environment variable schema and secrets;
- authentication and session identity;
- organization/workspace tenant context;
- Fastify application structure;
- gateway protocol and WebSocket dependency;
- queue technology and worker process;
- database pool/transactions;
- RLS test harness;
- audit event design;
- logging and request correlation;
- health/readiness endpoints;
- local development container or service scripts;
- test runners for unit/integration/RLS/protocol tests;
- CI validation.

## 9. Documentation Assessment

### CONTEXT.md

`CONTEXT.md` accurately describes the frontend as a demo and records Steps 01-22 as completed. It also correctly identifies that backend, authentication, persistence, authorization, telemetry, and real integrations are not implemented. The roadmap still begins with Step 23 — Billing, which is now stale for the backend-first request and will need a backend/roadmap update when implementation starts.

No rewrite is appropriate in this audit step.

### README.md

`README.md` accurately describes the frontend stack and the demo-only behavior of each module. It does not document backend setup because none exists, and it contains a visible NUL/UTF-16 suffix at its tail that should be cleaned up as a separate documentation repair.

The README package section should be reconciled with the root dependencies and package-manager convention. It should later gain backend application, migration, environment, and local infrastructure instructions.

### Existing architecture and protocol documentation

No dedicated architecture, migration, connector protocol, or backend planning documents were found outside `CONTEXT.md` and `README.md`.

### Audit status for documentation

- `CONTEXT.md`: needs roadmap correction when backend work is formally added, but no rewrite now.
- `README.md`: needs NUL suffix cleanup and backend setup documentation in a later step.
- New report: created successfully at this path.

## 10. Recommended M0 Implementation Sequence

1. **Reconcile repository tooling**
   - choose pnpm as the sole package manager;
   - remove or reconcile `package-lock.json`;
   - convert the repository into an explicit pnpm workspace if the proposed applications are in-scope;
   - define root scripts for typecheck, lint, test, build, migration, and local services.

2. **Define the M0 architecture boundaries**
   - settle Fastify API modules;
   - settle gateway ownership and protocol package;
   - settle queue/worker responsibility;
   - choose PostgreSQL tooling;
   - define application environments and runtime secrets.

3. **Design and review the tenant database foundation**
   - define organizations, users, memberships, roles, and teams;
   - choose tenant keys and RLS session context;
   - define core organizations, agents, projects, tasks, executions, reviews, integrations, usage, audit, and settings tables;
   - create the migration only in the implementation step after review.

4. **Add environment and local infrastructure configuration**
   - add `.env.example`;
   - add PostgreSQL local development configuration;
   - add Docker or Compose only if it is necessary for the chosen local workflow;
   - add migration, health, and shutdown conventions.

5. **Create shared foundation packages**
   - `config`;
   - `shared`;
   - `db`;
   - `connector-protocol`;
   - defer `openclaw-adapter` until protocol contracts are stable.

6. **Establish authentication and organization context**
   - integrate a chosen identity/session mechanism;
   - create organization bootstrap flow;
   - establish current-user and current-organization server context;
   - add organization membership and role tables.

7. **Implement database migration and RLS**
   - migrate in reviewed, ordered SQL files;
   - prove isolation in integration tests;
   - test cross-organization read/write attempts;
   - define API and worker database roles.

8. **Create the Fastify application foundation**
   - health/readiness endpoints;
   - structured error format;
   - request ID/correlation;
   - validation;
   - auth and tenant hooks;
   - initial organization/workspace/member routes.

9. **Create minimal agent protocol and gateway foundations**
   - versioned registration/envelope types;
   - gateway authentication;
   - tenant-scoped WebSocket sessions;
   - heartbeats and disconnect handling;
   - no framework-specific assumptions in core protocol.

10. **Create worker foundation**
   - queue abstraction;
   - job envelope;
   - retry and dead-letter behavior;
   - idempotency;
   - graceful shutdown;
   - observability.

11. **Add backend test and CI foundations**
   - unit tests;
   - API integration tests;
   - database/RLS tests;
   - protocol tests;
   - migration test or clean-database apply.

12. **Integrate frontend incrementally**
   - replace one vertical module at a time;
   - begin with organizations/members/auth;
   - add server state management only after API contracts stabilize;
   - preserve demo features until their backend replacements are verified.

## 11. Explicit Blockers

### Definite blockers

- `001_init.sql` is absent, so no existing schema can be approved or reused.
- There is no Fastify API project.
- There is no gateway or worker project.
- There is no PostgreSQL/RLS implementation.
- There is no authentication/session system.
- There is no monorepo workspace layout or shared package implementation.

### Decisions required before implementation

- Identity provider and session model.
- Package manager and workspace structure.
- PostgreSQL migration and RLS strategy.
- Queue technology.
- WebSocket gateway protocol and authentication.
- Credential/secret storage strategy.
- API versioning strategy.
- Frontend server-state library choice.
- Billing scope and provider decision (later, but organization identity/usage billing boundaries should be considered early).

These are architectural decisions, not missing frontend implementation tasks.

## 12. Final Step 02 Readiness

**Not ready to begin backend implementation until the blockers and M0 sequencing decisions are acknowledged.**

The repository is ready for an architecture/design step to establish the monorepo, schema, authentication, RLS, API, gateway, and worker foundations. It is not ready for direct Step 02 implementation against an existing database or backend because no database schema or backend project currently exists.
