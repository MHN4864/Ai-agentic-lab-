import { z } from "zod";

export const organizationStatusSchema = z.enum(["active", "suspended", "archived"]);
export const membershipStatusSchema = z.enum(["invited", "active", "suspended", "revoked"]);
export const connectorStatusSchema = z.enum(["pending", "connecting", "authenticating", "connected", "disconnected", "degraded", "revoked"]);
export const gatewayInstallationStatusSchema = z.enum(["pending-verification", "available", "unavailable", "degraded", "unknown"]);
export const agentAdministrativeStatusSchema = z.enum(["active", "disabled", "archived"]);
export const agentAvailabilityStatusSchema = z.enum(["available", "busy", "offline", "degraded", "unknown"]);
export const projectStatusSchema = z.enum(["draft", "active", "on-hold", "completed", "archived"]);
export const taskStatusSchema = z.enum(["draft", "ready", "assigned", "in-progress", "awaiting-review", "approved", "rejected", "cancelled"]);
export const assignmentStatusSchema = z.enum(["assigned", "revoked", "superseded"]);
export const executionStatusSchema = z.enum(["pending-dispatch", "dispatched", "acknowledged", "running", "succeeded", "failed", "cancelled", "timed-out", "unknown"]);
export const reviewStatusSchema = z.enum(["pending", "approved", "rejected", "changes-requested"]);
export const approvalRequestStatusSchema = z.enum(["pending", "approved", "rejected", "cancelled", "expired"]);

export type OrganizationStatus = z.infer<typeof organizationStatusSchema>;
export type ConnectorStatus = z.infer<typeof connectorStatusSchema>;
export type ExecutionStatus = z.infer<typeof executionStatusSchema>;
