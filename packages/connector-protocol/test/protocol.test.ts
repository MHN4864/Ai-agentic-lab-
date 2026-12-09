import assert from "node:assert/strict";
import test from "node:test";
import {
  protocolEnvelopeSchema, protocolMessageTypeSchema, payloadSchemas,
  CONNECTOR_PROTOCOL_VERSION, CONNECTOR_PROTOCOL_BATCH_LIMIT,
  parseProtocolMessage, protocolDirection,
  connectorHelloPayloadSchema, connectorAuthenticationPayloadSchema,
  heartbeatPayloadSchema, capabilityReportPayloadSchema,
  agentInventoryReportPayloadSchema, taskDispatchPayloadSchema,
  dispatchAcceptedPayloadSchema, dispatchRejectedPayloadSchema,
  executionEventReportPayloadSchema, executionResultReportPayloadSchema,
  usageReportPayloadSchema, synchronizationStatusPayloadSchema,
  requiresAuthentication,
} from "../dist/index.js";

const uuid = "550e8400-e29b-41d4-a716-446655440000";
const timestamp = "2026-12-10T10:00:00Z";

function envelope(messageType: string, payload: unknown) {
  return { protocolVersion: CONNECTOR_PROTOCOL_VERSION, messageType, messageId: uuid, timestamp, payload };
}

test("validates connector hello and authentication with fake secrets", () => {
  assert.equal(connectorHelloPayloadSchema.safeParse({ clientName: "fake-connector", clientVersion: "1.0.0", supportedProtocolVersions: [1] }).success, true);
  assert.equal(connectorAuthenticationPayloadSchema.safeParse({ connectorId: uuid, onboardingOrCredential: { kind: "connector-credential", secret: "fake-only-credential-value" }, nonce: "nonce", requestedAt: timestamp }).success, true);
});

test("validates heartbeat, capabilities and inventory", () => {
  assert.equal(heartbeatPayloadSchema.safeParse({ reportedAt: timestamp, runtimeHealth: "healthy" }).success, true);
  assert.equal(capabilityReportPayloadSchema.safeParse({ observedAt: timestamp, capabilities: [{ name: "agent-discovery", support: "advertised", verification: "advertised" }] }).success, false);
  assert.equal(capabilityReportPayloadSchema.safeParse({ observedAt: timestamp, capabilities: [{ name: "agent-discovery", support: "unknown", verification: "not-verified" }] }).success, true);
  assert.equal(agentInventoryReportPayloadSchema.safeParse({ agents: [{ agentId: uuid, externalReference: { framework: "openclaw", agentId: "opaque-agent" }, name: "Agent", availability: "unknown" }], synchronizationId: uuid, reportedAt: timestamp }).success, true);
});

test("validates task dispatch and acknowledgement stages", () => {
  const dispatch = { dispatchId: uuid, taskId: uuid, assignmentId: uuid, executionId: uuid, targetAgentId: uuid, externalAgentReference: { framework: "openclaw", agentId: "opaque-agent" }, instructions: "Inspect the synthetic test fixture", idempotencyKey: "dispatch-key-1" };
  assert.equal(taskDispatchPayloadSchema.safeParse(dispatch).success, true);
  assert.equal(dispatchAcceptedPayloadSchema.safeParse({ stage: "dispatch-accepted", dispatchId: uuid, executionId: uuid, acceptedAt: timestamp }).success, true);
  assert.equal(dispatchRejectedPayloadSchema.safeParse({ stage: "dispatch-rejected", dispatchId: uuid, reason: "unsupported-capability", rejectedAt: timestamp }).success, true);
});

test("validates execution event, result and partial usage reports", () => {
  const event = { id: uuid, executionId: uuid, agentId: uuid, normalizedType: "execution-progress", occurredAt: timestamp, progress: { percent: 40 } };
  assert.equal(executionEventReportPayloadSchema.safeParse({ event }).success, true);
  assert.equal(executionResultReportPayloadSchema.safeParse({ result: { executionId: uuid, status: "awaiting-human-review", reportedAt: timestamp } }).success, true);
  const usage = { id: uuid, organizationId: uuid, agentId: uuid, gatewayInstallationId: uuid, outputTokens: { availability: "reported", value: 0 }, reportedCost: { availability: "unavailable" }, observedAt: timestamp, semantics: "unknown", source: "unknown", completeness: "partial", valueType: "reported" };
  assert.equal(usageReportPayloadSchema.safeParse({ usage }).success, true);
});

test("validates synchronization and rejects protocol version or unknown types", () => {
  assert.equal(synchronizationStatusPayloadSchema.safeParse({ status: "replay-unavailable", reportedAt: timestamp }).success, true);
  assert.equal(protocolEnvelopeSchema.safeParse(envelope("connector.hello", {})).success, true);
  assert.equal(protocolEnvelopeSchema.safeParse({ ...envelope("connector.hello", {}), protocolVersion: 4 }).success, false);
  assert.equal(protocolEnvelopeSchema.safeParse(envelope("unknown.message", {})).success, false);
});

test("enforces direction and authentication boundaries", () => {
  assert.equal(requiresAuthentication("connector.hello"), false);
  assert.equal(requiresAuthentication("connector.authenticate"), false);
  assert.equal(requiresAuthentication("platform.authentication.accepted"), false);
  assert.equal(requiresAuthentication("platform.authentication.rejected"), false);
  assert.equal(requiresAuthentication("platform.protocol.rejected"), false);
  assert.equal(requiresAuthentication("platform.configuration"), true);
  assert.equal(requiresAuthentication("platform.heartbeat.acknowledged"), true);
  assert.equal(requiresAuthentication("connector.heartbeat"), true);
  assert.equal(parseProtocolMessage(envelope("connector.heartbeat", { reportedAt: timestamp })).messageType, "connector.heartbeat");
  assert.throws(() => parseProtocolMessage(envelope("connector.heartbeat", { reportedAt: timestamp, secret: "fake" })));
  assert.throws(() => parseProtocolMessage(envelope("connector.status.report", { runtime: { apiKey: "fake" } })));
});

test("oversized values and incorrect types are rejected", () => {
  assert.equal(taskDispatchPayloadSchema.safeParse({ dispatchId: uuid, taskId: uuid, assignmentId: uuid, executionId: uuid, targetAgentId: uuid, externalAgentReference: { framework: "openclaw", agentId: "agent" }, instructions: "x".repeat(50001), idempotencyKey: "key" }).success, false);
  assert.equal(heartbeatPayloadSchema.safeParse({ reportedAt: timestamp, runtimeHealth: "sometimes" }).success, false);
});

test("complete message catalog has explicit payload schemas", () => {
  assert.deepEqual(
    Object.keys(payloadSchemas).sort(),
    [...protocolMessageTypeSchema.options].sort(),
  );

  const usage = { id: uuid, organizationId: uuid, agentId: uuid, gatewayInstallationId: uuid, outputTokens: { availability: "reported", value: 0 }, reportedCost: { availability: "unavailable" }, observedAt: timestamp, semantics: "unknown", source: "unknown", completeness: "partial", valueType: "reported" };
  const event = { id: uuid, executionId: uuid, agentId: uuid, normalizedType: "execution-progress", occurredAt: timestamp, progress: { percent: 40 } };
  const dispatch = { dispatchId: uuid, taskId: uuid, assignmentId: uuid, executionId: uuid, targetAgentId: uuid, externalAgentReference: { framework: "openclaw", agentId: "opaque-agent" }, instructions: "Synthetic instructions", idempotencyKey: "dispatch-key" };

  const fixtures: Record<(typeof protocolMessageTypeSchema.options)[number], unknown> = {
    "connector.hello": { clientName: "Synthetic Connector", clientVersion: "1.0.0", supportedProtocolVersions: [1] },
    "connector.authenticate": { connectorId: uuid, onboardingOrCredential: { kind: "connector-credential", secret: "fake-only-secret-1234" }, nonce: "synthetic-nonce", requestedAt: timestamp },
    "connector.heartbeat": { reportedAt: timestamp },
    "connector.capabilities.report": { observedAt: timestamp, capabilities: [{ name: "agent-discovery", support: "unknown", verification: "not-verified" }] },
    "connector.status.report": { status: "connected", reportedAt: timestamp },
    "connector.inventory.report": { agents: [], synchronizationId: uuid, reportedAt: timestamp },
    "connector.inventory.update": { agents: [], synchronizationId: uuid, reportedAt: timestamp },
    "connector.availability.report": { reportedAt: timestamp, agents: [] },
    "connector.gateway-health.report": { gatewayInstallationId: uuid, status: "available", reportedAt: timestamp },
    "connector.session.report": { sessionId: uuid, agentId: uuid, externalReference: { framework: "openclaw", sessionId: "opaque-session" }, reportedAt: timestamp },
    "connector.dispatch.accepted": { stage: "dispatch-accepted", dispatchId: uuid, executionId: uuid, acceptedAt: timestamp },
    "connector.dispatch.rejected": { stage: "dispatch-rejected", dispatchId: uuid, reason: "unsupported-capability", rejectedAt: timestamp },
    "connector.execution.started": { dispatchId: uuid, executionId: uuid, startedAt: timestamp },
    "connector.execution.event": { event },
    "connector.execution.progress": { event },
    "connector.execution.result": { result: { executionId: uuid, status: "awaiting-human-review", reportedAt: timestamp } },
    "connector.execution.failed": { executionId: uuid, failedAt: timestamp },
    "connector.execution.cancelled": { executionId: uuid, cancelledAt: timestamp },
    "connector.usage.report": { usage },
    "connector.acknowledgement": { acknowledgedMessageId: uuid, acknowledgedAt: timestamp },
    "connector.synchronization.status": { status: "replay-unavailable", reportedAt: timestamp },
    "connector.recovery.request": { requestedAt: timestamp, fullResync: false },
    "platform.authentication.accepted": { connectorId: uuid, credentialScope: ["heartbeat"], negotiatedProtocolVersion: 1 },
    "platform.authentication.rejected": { reason: "invalid-token" },
    "platform.protocol.rejected": { supportedVersions: [1], reason: "unsupported-version" },
    "platform.configuration": { negotiatedProtocolVersion: 1 },
    "platform.heartbeat.acknowledged": { acknowledgedAt: timestamp },
    "platform.synchronization.request": { requestedAt: timestamp, reason: "reconnect" },
    "platform.agent-discovery.request": { requestedAt: timestamp },
    "platform.inventory-refresh.request": { requestedAt: timestamp },
    "platform.capability-refresh.request": { requestedAt: timestamp },
    "platform.task.dispatch": dispatch,
    "platform.execution.cancel": { executionId: uuid, requestedAt: timestamp },
    "platform.execution.status-request": { executionId: uuid, requestedAt: timestamp },
    "platform.result-retrieval.request": { executionId: uuid, requestedAt: timestamp },
    "platform.acknowledgement": { acknowledgedMessageId: uuid, acknowledgedAt: timestamp },
    "platform.protocol.error": { code: "VALIDATION_ERROR", message: "Synthetic validation error" },
    "platform.recovery.response": { status: "replay-unavailable" },
  };

  for (const messageType of protocolMessageTypeSchema.options) {
    assert.equal(payloadSchemas[messageType].safeParse(fixtures[messageType]).success, true, `missing/invalid fixture for ${messageType}`);
  }

  assert.equal(payloadSchemas["platform.execution.cancel"].safeParse({ executionId: "bad", requestedAt: timestamp }).success, false);
  assert.equal(payloadSchemas["platform.execution.cancel"].safeParse({ secret: "fake" }).success, false);
});

test("dispatch accepted and rejected message types enforce separate stages", () => {
  assert.equal(dispatchAcceptedPayloadSchema.safeParse({ stage: "message-received", dispatchId: uuid, receivedAt: timestamp }).success, true);
  assert.equal(dispatchAcceptedPayloadSchema.safeParse({ stage: "message-validated", dispatchId: uuid, validatedAt: timestamp }).success, true);
  assert.equal(dispatchAcceptedPayloadSchema.safeParse({ stage: "dispatch-accepted", dispatchId: uuid, executionId: uuid, acceptedAt: timestamp }).success, true);
  assert.equal(dispatchAcceptedPayloadSchema.safeParse({ stage: "external-execution-started", dispatchId: uuid, executionId: uuid, startedAt: timestamp }).success, true);
  assert.equal(dispatchAcceptedPayloadSchema.safeParse({ stage: "dispatch-rejected", dispatchId: uuid, reason: "invalid-task", rejectedAt: timestamp }).success, false);
  assert.equal(dispatchRejectedPayloadSchema.safeParse({ stage: "dispatch-rejected", dispatchId: uuid, reason: "invalid-task", rejectedAt: timestamp }).success, true);
  assert.equal(dispatchRejectedPayloadSchema.safeParse({ stage: "dispatch-accepted", dispatchId: uuid, executionId: uuid, acceptedAt: timestamp }).success, false);
  assert.throws(() => parseProtocolMessage(envelope("connector.dispatch.rejected", { stage: "dispatch-accepted", dispatchId: uuid, executionId: uuid, acceptedAt: timestamp })));
});

test("inventory and availability enforce the 100-entry protocol batch boundary", () => {
  assert.equal(CONNECTOR_PROTOCOL_BATCH_LIMIT, 100);

  const atLimit = Array.from({ length: CONNECTOR_PROTOCOL_BATCH_LIMIT }, (_, index) => ({
    agentId: uuid,
    externalReference: { framework: "openclaw", agentId: `opaque-agent-${index}` },
    name: `Synthetic Agent ${index}`,
    availability: "unknown" as const,
  }));
  const overLimit = [...atLimit, {
    agentId: uuid,
    externalReference: { framework: "openclaw", agentId: "opaque-agent-overflow" },
    name: "Overflow Agent",
    availability: "unknown" as const,
  }];

  assert.doesNotThrow(() => parseProtocolMessage(envelope("connector.inventory.report", {
    agents: atLimit,
    synchronizationId: uuid,
    reportedAt: timestamp,
  })));
  assert.throws(() => parseProtocolMessage(envelope("connector.inventory.report", {
    agents: overLimit,
    synchronizationId: uuid,
    reportedAt: timestamp,
  })));

  const availabilityAtLimit = atLimit.map(({ agentId, availability, externalReference }) => ({
    agentId,
    availability,
    externalReference,
  }));
  const availabilityOverLimit = [...availabilityAtLimit, {
    agentId: uuid,
    availability: "unknown" as const,
    externalReference: { framework: "openclaw", agentId: "opaque-agent-overflow" },
  }];

  assert.doesNotThrow(() => parseProtocolMessage(envelope("connector.availability.report", {
    reportedAt: timestamp,
    agents: availabilityAtLimit,
  })));
  assert.throws(() => parseProtocolMessage(envelope("connector.availability.report", {
    reportedAt: timestamp,
    agents: availabilityOverLimit,
  })));
});

test("acknowledgement direction matches the sender", () => {
  assert.equal(protocolDirection("connector.acknowledgement"), "connector-to-platform");
  assert.equal(protocolDirection("platform.acknowledgement"), "platform-to-connector");
  assert.doesNotThrow(() => parseProtocolMessage(envelope("connector.acknowledgement", {
    acknowledgedMessageId: uuid,
    acknowledgedAt: timestamp,
  })));
  assert.doesNotThrow(() => parseProtocolMessage(envelope("platform.acknowledgement", {
    acknowledgedMessageId: uuid,
    acknowledgedAt: timestamp,
  })));
});
