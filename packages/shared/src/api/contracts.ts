import { z } from "zod";
import { correlationIdSchema, boundedStringSchema } from "../validation/common.js";

export const errorCodeSchema = z.enum([
  "VALIDATION_ERROR", "AUTHENTICATION_REQUIRED", "AUTHORIZATION_DENIED",
  "RESOURCE_NOT_FOUND", "CONFLICT", "INVALID_STATE", "RATE_LIMITED",
  "SERVICE_UNAVAILABLE", "UNSUPPORTED_CAPABILITY", "PROTOCOL_INCOMPATIBILITY", "INTERNAL_ERROR",
]);

export const validationDetailSchema = z.object({
  path: z.string().max(500),
  message: boundedStringSchema(500),
  code: z.string().max(100).optional(),
}).strict();

export const apiErrorSchema = z.object({
  code: errorCodeSchema,
  message: boundedStringSchema(500),
  details: z.array(validationDetailSchema).max(100).optional(),
}).strict();

export const successResponseSchema = z.object({
  success: z.literal(true),
  data: z.unknown(),
  requestId: correlationIdSchema.optional(),
}).strict();

export const errorResponseSchema = z.object({
  success: z.literal(false),
  error: apiErrorSchema,
  requestId: correlationIdSchema.optional(),
}).strict();

export const cursorPaginationRequestSchema = z.object({
  limit: z.number().int().min(1).max(100).default(50),
  cursor: z.string().trim().min(1).max(2_048).optional(),
}).strict();

export const cursorPaginationResponseSchema = z.object({
  nextCursor: z.string().trim().min(1).max(2_048).nullable(),
  hasMore: z.boolean(),
}).strict();

export type ApiErrorCode = z.infer<typeof errorCodeSchema>;
