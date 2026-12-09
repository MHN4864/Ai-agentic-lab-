import { z } from "zod";
import { externalIdSchema, uuidSchema } from "../validation/common.js";

export function brandedUuidSchema<K extends string>(kind: K) {
  return uuidSchema.brand(kind);
}

export const organizationIdSchema = uuidSchema.brand("OrganizationId");
export const userIdSchema = uuidSchema.brand("UserId");
export const gatewayInstallationIdSchema = uuidSchema.brand("GatewayInstallationId");
export const connectorIdSchema = uuidSchema.brand("ConnectorId");
export const agentIdSchema = uuidSchema.brand("AgentId");
export const agentSessionIdSchema = uuidSchema.brand("AgentSessionId");
export const projectIdSchema = uuidSchema.brand("ProjectId");
export const taskIdSchema = uuidSchema.brand("TaskId");
export const taskAssignmentIdSchema = uuidSchema.brand("TaskAssignmentId");
export const executionIdSchema = uuidSchema.brand("ExecutionId");
export const executionEventIdSchema = uuidSchema.brand("ExecutionEventId");
export const reviewIdSchema = uuidSchema.brand("ReviewId");
export const approvalRequestIdSchema = uuidSchema.brand("ApprovalRequestId");
export const usageEventIdSchema = uuidSchema.brand("UsageEventId");
export const auditEventIdSchema = uuidSchema.brand("AuditEventId");

export const externalReferenceSchema = z.object({
  framework: z.string().trim().min(1).max(100),
  gatewayInstallationId: gatewayInstallationIdSchema.optional(),
  agentId: externalIdSchema.optional(),
  sessionId: externalIdSchema.optional(),
  sessionKey: externalIdSchema.optional(),
  executionId: externalIdSchema.optional(),
  eventId: externalIdSchema.optional(),
  sourceProtocolVersion: z.string().trim().min(1).max(50).optional(),
}).strict();

export type OrganizationId = z.infer<typeof organizationIdSchema>;
export type UserId = z.infer<typeof userIdSchema>;
export type ExternalReference = z.infer<typeof externalReferenceSchema>;
