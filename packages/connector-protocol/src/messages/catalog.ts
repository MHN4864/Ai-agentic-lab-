import { z } from "zod";
import { CONNECTOR_PROTOCOL_BATCH_LIMIT } from "../version.js";
import {
  agentIdSchema, executionIdSchema, externalIdSchema,
  safeDiagnosticSchema, taskIdSchema, taskAssignmentIdSchema,
  timestampSchema, usageEventSchema, executionEventSchema, executionResultSchema,
} from "@agent-workforce/shared";

export const heartbeatPayloadSchema = z.object({
  reportedAt: timestampSchema,
  runtimeHealth: z.enum(["healthy", "degraded", "unknown"]).optional(),
  runtime: z.object({ version: z.string().trim().max(50).optional(), uptimeSeconds: z.number().int().nonnegative().max(31_536_000).optional() }).strict().optional(),
}).strict();

export const capabilityReportPayloadSchema = z.object({
  framework: z.string().trim().min(1).max(100).optional(),
  frameworkVersion: z.string().trim().max(50).optional(),
  adapterVersion: z.string().trim().max(50).optional(),
  sourceProtocolVersion: z.string().trim().max(50).optional(),
  observedAt: timestampSchema,
  capabilities: z.array(z.object({
    name: z.enum(["agent-discovery", "agent-identity", "session-discovery", "session-creation", "session-monitoring", "task-dispatch", "execution-acknowledgement", "execution-lifecycle-events", "execution-cancellation", "result-retrieval", "artifact-retrieval", "usage-reporting", "health-reporting", "event-replay", "event-recovery"]),
    support: z.enum(["supported", "unsupported", "unknown"]),
    verification: z.enum(["advertised", "verified", "not-verified"]),
  }).strict()).max(CONNECTOR_PROTOCOL_BATCH_LIMIT),
}).strict();

export const agentInventoryReportPayloadSchema = z.object({
  agents: z.array(z.object({
    agentId: agentIdSchema,
    externalReference: z.object({ framework: z.string().trim().min(1).max(100), agentId: externalIdSchema }).strict(),
    name: z.string().trim().min(1).max(120),
    availability: z.enum(["available", "busy", "offline", "degraded", "unknown"]),
  }).strict()).max(CONNECTOR_PROTOCOL_BATCH_LIMIT),
  synchronizationId: z.string().uuid(),
  reportedAt: timestampSchema,
}).strict();

export const taskDispatchPayloadSchema = z.object({
  dispatchId: z.string().uuid(),
  taskId: taskIdSchema,
  assignmentId: taskAssignmentIdSchema,
  executionId: executionIdSchema,
  targetAgentId: agentIdSchema,
  externalAgentReference: z.object({ framework: z.string().trim().min(1).max(100), agentId: externalIdSchema }).strict(),
  instructions: z.string().trim().min(1).max(50_000),
  executionContext: z.string().trim().max(10_000).optional(),
  inputReferences: z.array(z.object({ reference: z.string().trim().min(1).max(255), purpose: z.string().trim().max(100).optional() }).strict()).max(CONNECTOR_PROTOCOL_BATCH_LIMIT).optional(),
  deadline: timestampSchema.optional(),
  constraints: z.record(z.string().max(100), z.union([z.string().max(2_000), z.number().finite(), z.boolean()])).refine((value) => Object.keys(value).length <= 50).optional(),
  idempotencyKey: z.string().trim().min(1).max(255),
  correlationId: z.string().uuid().optional(),
}).strict();

export const dispatchAcceptedPayloadSchema = z.discriminatedUnion("stage", [
  z.object({ stage: z.literal("message-received"), dispatchId: z.string().uuid(), receivedAt: timestampSchema }).strict(),
  z.object({ stage: z.literal("message-validated"), dispatchId: z.string().uuid(), validatedAt: timestampSchema }).strict(),
  z.object({ stage: z.literal("dispatch-accepted"), dispatchId: z.string().uuid(), executionId: executionIdSchema, acceptedAt: timestampSchema }).strict(),
  z.object({ stage: z.literal("external-execution-started"), dispatchId: z.string().uuid(), executionId: executionIdSchema, externalExecutionId: externalIdSchema.optional(), startedAt: timestampSchema }).strict(),
]);

export const dispatchRejectedPayloadSchema = z.object({
  stage: z.literal("dispatch-rejected"),
  dispatchId: z.string().uuid(),
  reason: z.enum(["agent-unavailable", "invalid-task", "unsupported-capability", "authorization-denied", "duplicate-dispatch"]),
  diagnostic: safeDiagnosticSchema.optional(),
  rejectedAt: timestampSchema,
}).strict();

export const dispatchAcknowledgementPayloadSchema = z.union([
  dispatchAcceptedPayloadSchema,
  dispatchRejectedPayloadSchema,
]);

export const executionEventReportPayloadSchema = z.object({
  event: executionEventSchema,
}).strict();

export const executionResultReportPayloadSchema = z.object({
  result: executionResultSchema,
}).strict();

export const usageReportPayloadSchema = z.object({
  usage: usageEventSchema,
}).strict();

export const synchronizationStatusPayloadSchema = z.object({
  status: z.enum(["synchronized", "synchronization-requested", "replay-available", "replay-unavailable", "full-resync-required"]),
  lastAcknowledgedMessageId: z.string().uuid().optional(),
  lastKnownSequence: z.number().int().nonnegative().max(9_007_199_254_740_991).optional(),
  sequenceScope: z.string().trim().max(255).optional(),
  cursor: z.string().trim().max(2048).optional(),
  reportedAt: timestampSchema,
}).strict();

export const recoveryRequestPayloadSchema = z.object({
  requestedAt: timestampSchema,
  lastAcknowledgedMessageId: z.string().uuid().optional(),
  lastKnownSequence: z.number().int().nonnegative().max(9_007_199_254_740_991).optional(),
  sequenceScope: z.string().trim().max(255).optional(),
  fullResync: z.boolean(),
}).strict();

export const protocolErrorPayloadSchema = z.object({
  code: z.enum(["VALIDATION_ERROR", "UNSUPPORTED_PROTOCOL", "UNKNOWN_MESSAGE_TYPE", "AUTHENTICATION_REQUIRED", "INVALID_STATE", "INTERNAL_ERROR"]),
  message: z.string().trim().min(1).max(500),
  relatedMessageId: z.string().uuid().optional(),
}).strict();

export const connectorStatusPayloadSchema = z.object({
  status: z.enum(["pending", "connecting", "authenticating", "connected", "disconnected", "degraded", "revoked"]),
  reportedAt: timestampSchema,
  diagnostic: safeDiagnosticSchema.optional(),
}).strict();

export const gatewayHealthPayloadSchema = z.object({
  gatewayInstallationId: z.string().uuid(),
  status: z.enum(["available", "unavailable", "degraded", "unknown"]),
  reportedAt: timestampSchema,
}).strict();

export const sessionReportPayloadSchema = z.object({
  sessionId: z.string().uuid(),
  agentId: agentIdSchema,
  externalReference: z.object({
    framework: z.string().trim().min(1).max(100),
    sessionId: externalIdSchema.optional(),
    sessionKey: externalIdSchema.optional(),
  }).strict(),
  reportedAt: timestampSchema,
}).strict();

export const platformConfigurationPayloadSchema = z.object({
  heartbeatIntervalSeconds: z.number().int().min(5).max(3600).optional(),
  negotiatedProtocolVersion: z.literal(1),
  requestedAt: timestampSchema.optional(),
}).strict();

export const heartbeatAcknowledgedPayloadSchema = z.object({
  acknowledgedAt: timestampSchema,
  negotiatedHeartbeatIntervalSeconds: z.number().int().min(5).max(3600).optional(),
}).strict();

export const synchronizationRequestPayloadSchema = z.object({
  requestedAt: timestampSchema,
  reason: z.enum(["scheduled", "gap-detected", "reconnect", "operator-requested"]),
  cursor: z.string().trim().max(2048).optional(),
}).strict();

export const refreshRequestPayloadSchema = z.object({
  requestedAt: timestampSchema,
  correlationId: z.string().uuid().optional(),
}).strict();

export const executionCancelPayloadSchema = z.object({
  executionId: executionIdSchema,
  requestedAt: timestampSchema,
  reason: z.enum(["operator-requested", "timeout", "invalid-state", "tenant-revocation"]).optional(),
}).strict();

export const executionStatusRequestPayloadSchema = z.object({
  executionId: executionIdSchema,
  requestedAt: timestampSchema,
}).strict();

export const resultRetrievalRequestPayloadSchema = z.object({
  executionId: executionIdSchema,
  requestedAt: timestampSchema,
  includeArtifacts: z.boolean().optional(),
}).strict();

export const protocolRejectedPayloadSchema = z.object({
  supportedVersions: z.array(z.literal(1)).min(1).max(20),
  requestedVersion: z.number().int().positive().optional(),
  reason: z.literal("unsupported-version"),
}).strict();

export const recoveryResponsePayloadSchema = z.object({
  status: z.enum(["replay-available", "replay-unavailable", "full-resync-required"]),
  cursor: z.string().trim().max(2048).optional(),
  replayAvailableUntil: timestampSchema.optional(),
}).strict();

export const acknowledgementPayloadSchema = z.object({
  acknowledgedMessageId: z.string().uuid(),
  acknowledgedAt: timestampSchema,
}).strict();
