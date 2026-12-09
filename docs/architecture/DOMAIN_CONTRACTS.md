# Domain Contracts

Step 05 adds framework-independent, runtime-validated contracts for the future backend. These contracts are not database tables and do not implement business workflows.

## Package boundary

`@agent-workforce/shared` contains domain entities, identifiers, statuses, actors, API responses, pagination, events, execution normalization, usage telemetry and audit contracts. It has no dependency on Fastify, PostgreSQL, WebSocket implementations or Next.js.

## Identifier conventions

Platform-owned identifiers are UUIDs and branded through Zod schemas. External framework identifiers are opaque strings bounded to 255 characters. External identifiers are scoped by organization, gateway installation, framework and relevant agent, session or run parent.

## Status model

- Organization: `active`, `suspended`, `archived`
- Membership: `invited`, `active`, `suspended`, `revoked`
- Connector: `pending`, `connecting`, `authenticating`, `connected`, `disconnected`, `degraded`, `revoked`
- Gateway installation: `pending-verification`, `available`, `unavailable`, `degraded`, `unknown`
- Agent administrative status: `active`, `disabled`, `archived`
- Agent availability: `available`, `busy`, `offline`, `degraded`, `unknown`
- Project: `draft`, `active`, `on-hold`, `completed`, `archived`
- Task: `draft`, `ready`, `assigned`, `in-progress`, `awaiting-review`, `approved`, `rejected`, `cancelled`
- Assignment: `assigned`, `revoked`, `superseded`
- Execution: `pending-dispatch`, `dispatched`, `acknowledged`, `running`, `succeeded`, `failed`, `cancelled`, `timed-out`, `unknown`
- Review: `pending`, `approved`, `rejected`, `changes-requested`
- Approval request: `pending`, `approved`, `rejected`, `cancelled`, `expired`

## Critical distinctions

A gateway installation is a framework deployment, while a connector is the customer-side integration component. An agent has sessions, and a session can contain multiple executions. Task assignment is ownership and does not dispatch work. An execution attempt is separate from assignment and task approval. A successful result may still require human review.

## Actors

Actors are discriminated unions for human users, agents, connectors, system actors and worker services. A client actor identifier is not authenticated identity and does not grant trust.

## API and pagination

Success responses use `{ success: true, data, requestId? }`. Error responses use `{ success: false, error: { code, message, details? }, requestId? }`. Stable error codes include validation, authentication, authorization, not found, conflict, invalid state, rate limiting, service availability, unsupported capability, protocol incompatibility and internal errors.

Paginated requests use a bounded cursor and limit between 1 and 100. Responses provide `nextCursor` and `hasMore`; total counts are not required.

## Event envelopes

Platform events distinguish platform event IDs from source event IDs, platform timestamps from source timestamps, and platform ordering from source sequence. A source sequence is scoped to a connection, gateway, agent, session or run stream and is not assumed globally monotonic.

## Execution and usage

Execution terminal metadata permits unknown outcomes and unavailable results. Missing usage measurements remain unavailable. Explicit zero is a reported value, and cost uses precision-safe decimal strings rather than floating-point numbers. The contracts do not calculate or aggregate usage.
