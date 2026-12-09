import { z } from "zod";
import { CONNECTOR_PROTOCOL_BATCH_LIMIT, CONNECTOR_PROTOCOL_VERSION } from "./version.js";
import { protocolEnvelopeSchema, protocolMessageTypeSchema, type ProtocolMessageType } from "./envelope.js";
import { connectorHelloPayloadSchema, connectorAuthenticationPayloadSchema, authenticationAcceptedPayloadSchema, authenticationRejectedPayloadSchema } from "./authentication/messages.js";
import {
  heartbeatPayloadSchema, capabilityReportPayloadSchema, agentInventoryReportPayloadSchema,
  taskDispatchPayloadSchema, dispatchAcceptedPayloadSchema, dispatchRejectedPayloadSchema,
  executionEventReportPayloadSchema, executionResultReportPayloadSchema, usageReportPayloadSchema,
  synchronizationStatusPayloadSchema, recoveryRequestPayloadSchema, protocolErrorPayloadSchema,
  connectorStatusPayloadSchema, gatewayHealthPayloadSchema, sessionReportPayloadSchema,
  platformConfigurationPayloadSchema, heartbeatAcknowledgedPayloadSchema,
  synchronizationRequestPayloadSchema, refreshRequestPayloadSchema,
  executionCancelPayloadSchema, executionStatusRequestPayloadSchema,
  resultRetrievalRequestPayloadSchema, protocolRejectedPayloadSchema,
  recoveryResponsePayloadSchema, acknowledgementPayloadSchema,
} from "./messages/catalog.js";

export type ProtocolDirection = "connector-to-platform" | "platform-to-connector" | "bidirectional";

export const connectorToPlatformTypes = new Set<ProtocolMessageType>([
  "connector.hello", "connector.authenticate", "connector.heartbeat", "connector.capabilities.report",
  "connector.status.report", "connector.inventory.report", "connector.inventory.update", "connector.availability.report",
  "connector.gateway-health.report", "connector.session.report", "connector.dispatch.accepted", "connector.dispatch.rejected",
  "connector.execution.started", "connector.execution.event", "connector.execution.progress", "connector.execution.result",
  "connector.execution.failed", "connector.execution.cancelled", "connector.usage.report", "connector.acknowledgement",
  "connector.synchronization.status", "connector.recovery.request",
]);

export const platformToConnectorTypes = new Set<ProtocolMessageType>([
  "platform.authentication.accepted", "platform.authentication.rejected", "platform.protocol.rejected",
  "platform.configuration", "platform.heartbeat.acknowledged", "platform.synchronization.request",
  "platform.agent-discovery.request", "platform.inventory-refresh.request", "platform.capability-refresh.request",
  "platform.task.dispatch", "platform.execution.cancel", "platform.execution.status-request", "platform.result-retrieval.request",
  "platform.acknowledgement", "platform.protocol.error", "platform.recovery.response",
]);

export function protocolDirection(messageType: ProtocolMessageType): ProtocolDirection {
  if (messageType.startsWith("connector.")) return "connector-to-platform";
  if (messageType.startsWith("platform.")) return "platform-to-connector";
  return "bidirectional";
}

export function requiresAuthentication(messageType: ProtocolMessageType): boolean {
  const preAuthenticationMessages = new Set<ProtocolMessageType>([
    "connector.hello",
    "connector.authenticate",
    "platform.authentication.accepted",
    "platform.authentication.rejected",
    "platform.protocol.rejected",
  ]);
  return !preAuthenticationMessages.has(messageType);
}

const forbiddenSecretKeys = new Set(["secret", "password", "credential", "privateKey", "apiKey", "token", "authorization"]);

function containsSecretField(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(containsSecretField);
  if (typeof value !== "object" || value === null) return false;
  return Object.entries(value).some(([key, nested]) => forbiddenSecretKeys.has(key) || containsSecretField(nested));
}

export const payloadSchemas = {
  "connector.hello": connectorHelloPayloadSchema,
  "connector.authenticate": connectorAuthenticationPayloadSchema,
  "connector.heartbeat": heartbeatPayloadSchema,
  "connector.capabilities.report": capabilityReportPayloadSchema,
  "connector.status.report": connectorStatusPayloadSchema,
  "connector.inventory.report": agentInventoryReportPayloadSchema,
  "connector.inventory.update": agentInventoryReportPayloadSchema,
  "connector.availability.report": z.object({
    reportedAt: z.string().datetime({ offset: true }),
    agents: z.array(z.object({
      agentId: z.string().uuid(),
      availability: z.enum(["available", "busy", "offline", "degraded", "unknown"]),
      externalReference: z.object({ framework: z.string().max(100), agentId: z.string().max(255) }).strict().optional(),
    }).strict()).max(CONNECTOR_PROTOCOL_BATCH_LIMIT),
  }).strict(),
  "connector.gateway-health.report": gatewayHealthPayloadSchema,
  "connector.session.report": sessionReportPayloadSchema,
  "connector.dispatch.accepted": dispatchAcceptedPayloadSchema,
  "connector.dispatch.rejected": dispatchRejectedPayloadSchema,
  "connector.execution.started": z.object({
    dispatchId: z.string().uuid(), executionId: z.string().uuid(),
    startedAt: z.string().datetime({ offset: true }), externalExecutionId: z.string().max(255).optional(),
  }).strict(),
  "connector.execution.event": executionEventReportPayloadSchema,
  "connector.execution.progress": executionEventReportPayloadSchema,
  "connector.execution.result": executionResultReportPayloadSchema,
  "connector.execution.failed": z.object({
    executionId: z.string().uuid(), failedAt: z.string().datetime({ offset: true }),
    diagnostic: z.string().max(1000).optional(),
  }).strict(),
  "connector.execution.cancelled": z.object({
    executionId: z.string().uuid(), cancelledAt: z.string().datetime({ offset: true }),
    reason: z.string().max(500).optional(),
  }).strict(),
  "connector.usage.report": usageReportPayloadSchema,
  "connector.acknowledgement": acknowledgementPayloadSchema,
  "connector.synchronization.status": synchronizationStatusPayloadSchema,
  "connector.recovery.request": recoveryRequestPayloadSchema,

  "platform.authentication.accepted": authenticationAcceptedPayloadSchema,
  "platform.authentication.rejected": authenticationRejectedPayloadSchema,
  "platform.protocol.rejected": protocolRejectedPayloadSchema,
  "platform.configuration": platformConfigurationPayloadSchema,
  "platform.heartbeat.acknowledged": heartbeatAcknowledgedPayloadSchema,
  "platform.synchronization.request": synchronizationRequestPayloadSchema,
  "platform.agent-discovery.request": refreshRequestPayloadSchema,
  "platform.inventory-refresh.request": refreshRequestPayloadSchema,
  "platform.capability-refresh.request": refreshRequestPayloadSchema,
  "platform.task.dispatch": taskDispatchPayloadSchema,
  "platform.execution.cancel": executionCancelPayloadSchema,
  "platform.execution.status-request": executionStatusRequestPayloadSchema,
  "platform.result-retrieval.request": resultRetrievalRequestPayloadSchema,
  "platform.acknowledgement": acknowledgementPayloadSchema,
  "platform.protocol.error": protocolErrorPayloadSchema,
  "platform.recovery.response": recoveryResponsePayloadSchema,
} satisfies Record<ProtocolMessageType, z.ZodType>;

export function parseProtocolMessage(input: unknown) {
  const envelope = protocolEnvelopeSchema.parse(input);
  if (envelope.protocolVersion !== CONNECTOR_PROTOCOL_VERSION) {
    throw new z.ZodError([{ code: "custom", path: ["protocolVersion"], message: "Unsupported protocol version" }]);
  }
  if (envelope.messageType !== "connector.authenticate" && containsSecretField(envelope.payload)) {
    throw new z.ZodError([{ code: "custom", path: ["payload"], message: "Credential fields are not allowed in ordinary protocol messages" }]);
  }
  const schema = payloadSchemas[envelope.messageType];
  return { ...envelope, payload: schema.parse(envelope.payload) };
}

export function safeParseProtocolMessage(input: unknown) {
  try {
    return { success: true as const, data: parseProtocolMessage(input) };
  } catch (error) {
    return { success: false as const, error };
  }
}

export { protocolMessageTypeSchema };
