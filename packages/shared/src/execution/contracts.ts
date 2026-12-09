import { z } from "zod";
import { agentIdSchema, agentSessionIdSchema, executionIdSchema, executionEventIdSchema } from "../domain/identifiers.js";
import { jsonObjectSchema, safeDiagnosticSchema, timestampSchema, externalIdSchema } from "../validation/common.js";

export const normalizedExecutionEventTypeSchema = z.enum([
  "execution-started", "execution-progress", "execution-awaiting-input",
  "execution-completed", "execution-failed", "execution-cancelled",
  "result-reported", "usage-reported",
]);

export const executionEventSchema = z.object({
  id: executionEventIdSchema,
  executionId: executionIdSchema,
  agentId: agentIdSchema,
  sessionId: agentSessionIdSchema.optional(),
  normalizedType: normalizedExecutionEventTypeSchema,
  occurredAt: timestampSchema,
  sourceEventId: externalIdSchema.optional(),
  sourceSequence: z.number().int().nonnegative().max(9_007_199_254_740_991).optional(),
  progress: z.object({
    percent: z.number().int().min(0).max(100).optional(),
    phase: z.string().trim().max(100).optional(),
  }).strict().optional(),
  terminal: z.object({
    outcome: z.enum(["succeeded", "failed", "cancelled", "timed-out", "unknown"]),
    startedAt: timestampSchema.optional(),
    endedAt: timestampSchema.optional(),
    reason: z.string().trim().max(500).optional(),
    cancellationRequested: z.boolean().optional(),
    errorClassification: z.enum(["invalid-request", "dispatch-rejected", "framework-error", "timeout", "cancelled", "unknown"]).optional(),
    resultAvailable: z.enum(["available", "incomplete", "unavailable", "unknown"]),
  }).strict().optional(),
  usageEventId: z.string().uuid().optional(),
}).strict();

export const executionResultStatusSchema = z.enum(["no-result", "incomplete", "succeeded", "failed", "awaiting-human-review"]);
export const executionResultSchema = z.object({
  executionId: executionIdSchema,
  status: executionResultStatusSchema,
  summary: z.string().trim().max(2_000).optional(),
  textOutput: z.string().max(50_000).optional(),
  structuredOutput: jsonObjectSchema.optional(),
  artifactReferences: z.array(z.object({
    reference: z.string().trim().min(1).max(255),
    name: z.string().trim().max(255).optional(),
  }).strict()).max(100).optional(),
  error: z.object({ classification: z.enum(["invalid-request", "framework-error", "timeout", "cancelled", "unknown"]), diagnostic: safeDiagnosticSchema.optional() }).strict().optional(),
  reportedAt: timestampSchema,
  externalResultReference: externalIdSchema.optional(),
}).strict();

export type ExecutionResult = z.infer<typeof executionResultSchema>;
