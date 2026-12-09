import { z } from "zod";
import { actorSchema } from "../actors.js";
import { organizationIdSchema, externalReferenceSchema } from "../domain/identifiers.js";
import { correlationIdSchema, idempotencyKeySchema, jsonObjectSchema, timestampSchema, uuidSchema } from "../validation/common.js";

export const sourceSequenceSchema = z.object({
  scope: z.enum(["connection", "gateway", "agent", "session", "run"]),
  scopeId: z.string().trim().min(1).max(255),
  sequence: z.number().int().nonnegative().max(9_007_199_254_740_991),
}).strict();

export const platformEventTypeSchema = z.enum([
  "connector.connected", "connector.disconnected", "connector.degraded",
  "agent.discovered", "agent.inventory.updated", "agent.availability.changed",
  "task.assigned", "task.dispatch.requested", "execution.acknowledged",
  "execution.started", "execution.progress", "execution.completed",
  "execution.failed", "execution.cancelled", "execution.result.reported",
  "usage.reported", "review.decision",
]);

export const platformEventEnvelopeSchema = z.object({
  eventId: uuidSchema,
  eventType: platformEventTypeSchema,
  eventSchemaVersion: z.literal(1),
  occurredAt: timestampSchema,
  observedAt: timestampSchema.optional(),
  organizationId: organizationIdSchema,
  actor: actorSchema,
  resource: z.object({
    type: z.enum(["organization", "gateway-installation", "connector", "agent", "session", "project", "task", "assignment", "execution", "review", "approval-request", "usage-event", "audit-event"]),
    id: uuidSchema,
  }).strict(),
  correlationId: correlationIdSchema.optional(),
  causationId: uuidSchema.optional(),
  idempotencyKey: idempotencyKeySchema.optional(),
  source: externalReferenceSchema.optional(),
  sourceEventId: z.string().trim().min(1).max(255).optional(),
  sourceSequence: sourceSequenceSchema.optional(),
  payload: jsonObjectSchema,
}).strict();

export type PlatformEventEnvelope = z.infer<typeof platformEventEnvelopeSchema>;
