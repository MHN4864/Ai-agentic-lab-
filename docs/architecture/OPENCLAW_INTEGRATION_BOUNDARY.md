# OpenClaw Integration Boundary

OpenClaw is the initial framework target, but it remains isolated in `@agent-workforce/openclaw-adapter` during Step 05.

## Two connections

1. Customer-side Connector ↔ SaaS Agent Gateway: platform-owned SaaS Connector Protocol.
2. Customer-side Connector ↔ customer OpenClaw Gateway: native OpenClaw protocol implemented through the future OpenClaw Adapter.

The SaaS Agent Gateway never connects directly to a customer OpenClaw Gateway.

## Preliminary diagnostic evidence

A separate diagnostic project established preliminary evidence that an OpenClaw installation may support token authentication, WebSocket capability advertisement, heartbeat/presence events, execution lifecycle events, assistant streaming, final responses, external agent/session/run identifiers, sequence numbers and partial usage reporting. These observations are not production capability verification.

## Framework-independent accommodation

Shared and protocol contracts support opaque external agent, session, session-key, execution/run, event and sequence references. Source protocol version and framework metadata are optional. Capabilities distinguish supported, unsupported and unknown, and advertised, verified or not-verified observations.

## Deferred to Step 08

The following remain unverified:

- real agent discovery through RPC;
- programmatic task delivery and acknowledgement semantics;
- structured result retrieval;
- device identity and signed challenges;
- pairing and scoped device credentials;
- complete usage and cost accounting;
- reliable reconnection;
- replay and recovery semantics;
- official client package compatibility;
- operation-specific permissions.

Step 05 does not implement OpenClaw SDK dependencies, native RPC calls, authentication, Gateway connection logic, device pairing or event interpretation.
