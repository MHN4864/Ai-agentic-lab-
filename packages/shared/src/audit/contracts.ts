import { z } from "zod";
import { actorSchema } from "../actors.js";
import { auditEventIdSchema, organizationIdSchema } from "../domain/identifiers.js";
import { correlationIdSchema, jsonObjectSchema, timestampSchema, uuidSchema } from "../validation/common.js";

export const auditEventSchema = z.object({
  id: auditEventIdSchema,
  organizationId: organizationIdSchema,
  actor: actorSchema,
  action: z.string().trim().min(1).max(200),
  targetResourceType: z.enum(["organization", "gateway-installation", "connector", "agent", "session", "project", "task", "assignment", "execution", "review", "approval-request", "usage-event"]),
  targetResourceId: uuidSchema,
  occurredAt: timestampSchema,
  correlationId: correlationIdSchema.optional(),
  outcome: z.enum(["succeeded", "failed", "denied"]),
  metadata: jsonObjectSchema.optional(),
}).strict();
