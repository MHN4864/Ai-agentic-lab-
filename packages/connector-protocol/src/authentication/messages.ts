import { z } from "zod";
import { boundedStringSchema, connectorIdSchema, gatewayInstallationIdSchema, timestampSchema } from "@agent-workforce/shared";

export const connectorHelloPayloadSchema = z.object({
  connectorId: connectorIdSchema.optional(),
  installationId: gatewayInstallationIdSchema.optional(),
  clientName: boundedStringSchema(100),
  clientVersion: boundedStringSchema(50),
  supportedProtocolVersions: z.array(z.literal(1)).min(1).max(20),
}).strict();

export const connectorAuthenticationPayloadSchema = z.object({
  connectorId: connectorIdSchema,
  onboardingOrCredential: z.object({
    kind: z.enum(["one-time-onboarding-token", "connector-credential"]),
    secret: z.string().trim().min(16).max(4096),
  }).strict(),
  nonce: boundedStringSchema(255),
  requestedAt: timestampSchema,
}).strict();

export const authenticationAcceptedPayloadSchema = z.object({
  connectorId: connectorIdSchema,
  credentialScope: z.array(z.enum(["heartbeat", "inventory", "events", "dispatch-status"])).max(20),
  heartbeatIntervalSeconds: z.number().int().min(5).max(3600).optional(),
  negotiatedProtocolVersion: z.literal(1),
}).strict();

export const authenticationRejectedPayloadSchema = z.object({
  reason: z.enum(["invalid-token", "invalid-credential", "revoked", "tenant-mismatch", "expired"]),
  safeDiagnostic: boundedStringSchema(500).optional(),
}).strict();
