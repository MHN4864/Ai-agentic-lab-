import { z } from "zod";
import { agentIdSchema, connectorIdSchema, gatewayInstallationIdSchema, organizationIdSchema, agentSessionIdSchema, executionIdSchema, usageEventIdSchema } from "../domain/identifiers.js";
import { externalIdSchema, nonNegativeIntSchema, timestampSchema } from "../validation/common.js";

export const measurementAvailabilitySchema = z.enum(["reported", "unavailable"]);
export const usageMeasurementSchema = z.object({
  availability: measurementAvailabilitySchema,
  value: nonNegativeIntSchema.optional(),
}).strict().superRefine((value, context) => {
  if (value.availability === "reported" && value.value === undefined) {
    context.addIssue({ code: "custom", message: "Reported measurements require a value" });
  }
});

export const measurementSemanticsSchema = z.enum(["incremental", "cumulative", "unknown"]);
export const reportedValueSchema = z.enum(["reported", "estimated"]);
export const precisionDecimalSchema = z.string().regex(/^(?:0|[1-9]\d*)(?:\.\d{1,12})?$/, "Must be a non-negative precision-safe decimal string");

export const usageEventSchema = z.object({
  id: usageEventIdSchema,
  organizationId: organizationIdSchema,
  agentId: agentIdSchema,
  gatewayInstallationId: gatewayInstallationIdSchema,
  connectorId: connectorIdSchema.optional(),
  sessionId: agentSessionIdSchema.optional(),
  executionId: executionIdSchema.optional(),
  provider: z.string().trim().max(100).optional(),
  model: z.string().trim().max(100).optional(),
  inputTokens: usageMeasurementSchema.optional(),
  outputTokens: usageMeasurementSchema.optional(),
  cachedInputTokens: usageMeasurementSchema.optional(),
  cacheCreationTokens: usageMeasurementSchema.optional(),
  totalTokens: usageMeasurementSchema.optional(),
  reportedCost: z.object({
    availability: measurementAvailabilitySchema,
    amount: precisionDecimalSchema.optional(),
    currency: z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  }).strict().superRefine((value, context) => {
    if (value.availability === "reported" && (value.amount === undefined || value.currency === undefined)) {
      context.addIssue({ code: "custom", message: "Reported cost requires amount and currency" });
    }
  }),
  observedAt: timestampSchema,
  externalUsageReference: externalIdSchema.optional(),
  semantics: measurementSemanticsSchema,
  source: z.enum(["provider", "adapter", "connector", "platform-estimate", "unknown"]),
  completeness: z.enum(["complete", "partial", "unknown"]),
  valueType: reportedValueSchema,
}).strict();

export const modelPricingSchema = z.object({
  provider: z.string().trim().min(1).max(100),
  model: z.string().trim().min(1).max(100),
  currency: z.string().trim().regex(/^[A-Z]{3}$/),
  pricingUnit: z.enum(["per-million-tokens", "per-thousand-tokens", "per-token", "unknown"]),
  inputTokenRate: precisionDecimalSchema.optional(),
  outputTokenRate: precisionDecimalSchema.optional(),
  cachedTokenRate: precisionDecimalSchema.optional(),
  effectiveAt: timestampSchema,
  expiresAt: timestampSchema.optional(),
  provenance: z.string().trim().min(1).max(500),
}).strict();
