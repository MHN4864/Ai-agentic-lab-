# SaaS Connector Protocol

The SaaS Connector Protocol is our platform-owned, framework-independent WebSocket application protocol. It is unrelated to OpenClaw native protocol versions.

## Version

The initial protocol version is integer `1`. Unsupported versions are rejected. Message schemas are also versioned at the platform event level. Changes should be additive where practical; breaking changes require a new protocol version or explicit incompatible-version negotiation.

Unknown fields are rejected in strict payload schemas. Unknown message types are invalid operational messages and are not silently interpreted.

## Envelope

Every protocol message contains:

- `protocolVersion`
- `messageType`
- `messageId`
- `timestamp`
- Optional `correlationId`, `replyTo` and `idempotencyKey`
- Validated `payload`

Message IDs identify protocol messages. They are separate from event IDs and idempotency keys. Correlation IDs join requests and responses. Idempotency keys protect retry handling in future delivery code.

## Synthetic message catalog

| Message type | Direction | Purpose | Authentication |
|---|---|---|---|
| `connector.hello` | Connector → SaaS | Negotiate client identity and supported versions | No |
| `connector.authenticate` | Connector → SaaS | Exchange onboarding token or scoped credential | Secret-bearing, no |
| `connector.heartbeat` | Connector → SaaS | Report liveness and optional runtime health | Yes |
| `connector.capabilities.report` | Connector → SaaS | Report advertised or verified capabilities | Yes |
| `connector.status.report` | Connector → SaaS | Report Connector status | Yes |
| `connector.inventory.report` | Connector → SaaS | Synchronize agent inventory | Yes |
| `connector.inventory.update` | Connector → SaaS | Incrementally update inventory | Yes |
| `connector.availability.report` | Connector → SaaS | Report observed availability | Yes |
| `connector.gateway-health.report` | Connector → SaaS | Report gateway installation health | Yes |
| `connector.session.report` | Connector → SaaS | Report a framework session reference | Yes |
| `connector.dispatch.accepted` | Connector → SaaS | Report dispatch validation or acceptance stages | Yes |
| `connector.dispatch.rejected` | Connector → SaaS | Report machine-readable dispatch rejection | Yes |
| `connector.execution.started` | Connector → SaaS | Report external execution start | Yes |
| `connector.execution.event` | Connector → SaaS | Report normalized execution events | Yes |
| `connector.execution.progress` | Connector → SaaS | Report bounded progress metadata | Yes |
| `connector.execution.result` | Connector → SaaS | Report normalized result or review readiness | Yes |
| `connector.execution.failed` | Connector → SaaS | Report failure and safe diagnostics | Yes |
| `connector.execution.cancelled` | Connector → SaaS | Report cancellation | Yes |
| `connector.usage.report` | Connector → SaaS | Report framework-independent usage | Yes |
| `connector.acknowledgement` | Connector → SaaS | Confirm receipt of a SaaS message | Yes |
| `connector.synchronization.status` | Connector → SaaS | Report replay or resynchronization state | Yes |
| `connector.recovery.request` | Connector → SaaS | Request recovery or resynchronization | Yes |
| `platform.authentication.accepted` | SaaS → Connector | Confirm accepted authentication | No |
| `platform.authentication.rejected` | SaaS → Connector | Reject authentication safely | No |
| `platform.protocol.rejected` | SaaS → Connector | Reject unsupported protocol versions | No |
| `platform.configuration` | SaaS → Connector | Supply non-secret configuration | Yes |
| `platform.heartbeat.acknowledged` | SaaS → Connector | Acknowledge heartbeat | Yes |
| `platform.synchronization.request` | SaaS → Connector | Request synchronization | Yes |
| `platform.agent-discovery.request` | SaaS → Connector | Request agent discovery | Yes |
| `platform.inventory-refresh.request` | SaaS → Connector | Request an updated agent inventory | Yes |
| `platform.capability-refresh.request` | SaaS → Connector | Request updated capabilities | Yes |
| `platform.task.dispatch` | SaaS → Connector | Request framework-independent task dispatch | Yes |
| `platform.execution.cancel` | SaaS → Connector | Request execution cancellation | Yes |
| `platform.execution.status-request` | SaaS → Connector | Request execution status | Yes |
| `platform.result-retrieval.request` | SaaS → Connector | Request supported result retrieval | Yes |
| `platform.acknowledgement` | SaaS → Connector | Confirm receipt of a Connector message | Yes |
| `platform.protocol.error` | SaaS → Connector | Report a protocol error | Yes |
| `platform.recovery.response` | SaaS → Connector | Respond to recovery or resynchronization | Yes |

## Authentication boundary

Planned onboarding uses a short-lived one-time token exchanged for a scoped Connector credential. Only a credential hash is stored by the future SaaS database. Authentication payloads are the only ordinary protocol payloads that contain secret material. Operational payload schemas reject credentials and unrestricted metadata.

Transport connection opening does not prove authentication. Authentication is pending until an accepted response. Heartbeats require an authenticated connection in future Gateway implementation.

## Dispatch acknowledgement stages

Transport receipt, payload validation, dispatch acceptance and external execution start are distinct stages. Acceptance does not prove execution started. Started does not prove success. Success does not prove human approval.

## Reliability

At-least-once delivery is assumed for future implementations. Messages may duplicate or arrive out of order. Recovery contracts carry the last acknowledged message, optional sequence/cursor and full-resynchronization state. Exactly-once delivery and replay availability are not promised.

## Tenant isolation

Organization and connector IDs in payloads are ownership claims, not trusted authorization evidence. The future Gateway must derive trusted identity from authenticated connection context and validate payload references against it. RLS and authorization middleware are deferred.

## Payload validation and handshake requirements

Every declared `ProtocolMessageType` has an explicit payload schema in the compile-time exhaustive payload registry. No unknown or undeclared message type can fall through generic envelope validation. Minimal schemas are used for message categories that remain intentionally deferred; these shapes describe only fields needed for the documented contract purpose.

The following messages are available during the pre-authentication handshake and do not require an authenticated session:

- `connector.hello`
- `connector.authenticate`
- `platform.authentication.accepted`
- `platform.authentication.rejected`
- `platform.protocol.rejected`

All other catalog messages require authenticated context in a future Gateway implementation. This is a contract classification only and does not implement authentication middleware.

Dispatch acceptance and rejection are separate payload schemas. Accepted payload stages are `message-received`, `message-validated`, `dispatch-accepted`, and `external-execution-started`. Rejected payloads allow only `dispatch-rejected`. A rejection payload cannot be parsed under `connector.dispatch.accepted`, and an acceptance payload cannot be parsed under `connector.dispatch.rejected`.

## Batch limits

The effective Connector Protocol collection limit is 100 entries. This limit applies consistently to JSON payload arrays, capability reports, inventory and availability batches, and dispatch input reference arrays. Inventory and availability payloads reject the 101st entry.

## Acknowledgement directions

`connector.acknowledgement` is sent by the Connector to SaaS. `platform.acknowledgement` is sent by SaaS to the Connector.
