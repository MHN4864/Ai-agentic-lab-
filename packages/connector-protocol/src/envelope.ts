import { z } from "zod";
import { correlationIdSchema, idempotencyKeySchema, jsonObjectSchema, timestampSchema, uuidSchema } from "@agent-workforce/shared";
import { protocolVersionSchema } from "./version.js";

export const protocolMessageTypeSchema = z.enum([
  "connector.hello", "connector.authenticate", "connector.heartbeat", "connector.capabilities.report",
  "connector.status.report", "connector.inventory.report", "connector.inventory.update", "connector.availability.report",
  "connector.gateway-health.report", "connector.session.report", "connector.dispatch.accepted",
  "connector.dispatch.rejected", "connector.execution.started", "connector.execution.event",
  "connector.execution.progress", "connector.execution.result", "connector.execution.failed",
  "connector.execution.cancelled", "connector.usage.report", "connector.acknowledgement",
  "connector.synchronization.status", "connector.recovery.request",
  "platform.authentication.accepted", "platform.authentication.rejected", "platform.protocol.rejected",
  "platform.configuration", "platform.heartbeat.acknowledged", "platform.synchronization.request",
  "platform.agent-discovery.request", "platform.inventory-refresh.request", "platform.capability-refresh.request",
  "platform.task.dispatch", "platform.execution.cancel", "platform.execution.status-request",
  "platform.result-retrieval.request", "platform.acknowledgement", "platform.protocol.error",
  "platform.recovery.response",
]);

export const protocolEnvelopeSchema = z.object({
  protocolVersion: protocolVersionSchema,
  messageType: protocolMessageTypeSchema,
  messageId: uuidSchema,
  timestamp: timestampSchema,
  correlationId: correlationIdSchema.optional(),
  replyTo: uuidSchema.optional(),
  idempotencyKey: idempotencyKeySchema.optional(),
  payload: jsonObjectSchema,
}).strict();

export type ProtocolMessageType = z.infer<typeof protocolMessageTypeSchema>;
export type ProtocolEnvelope = z.infer<typeof protocolEnvelopeSchema>;
