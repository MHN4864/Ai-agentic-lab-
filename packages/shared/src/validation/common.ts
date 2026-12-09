import { z } from "zod";

export const uuidSchema = z.string().uuid("Must be a UUID");
export const externalIdSchema = z.string().trim().min(1).max(255);
export const nameSchema = z.string().trim().min(1).max(120);
export const descriptionSchema = z.string().trim().max(2_000);
export const safeDiagnosticSchema = z.string().trim().min(1).max(1_000);
export const timestampSchema = z.string().datetime({ offset: true });
export const correlationIdSchema = uuidSchema;
export const idempotencyKeySchema = z.string().trim().min(1).max(255);
export const nonNegativeIntSchema = z.number().int().nonnegative().max(2_147_483_647);
export const MAX_JSON_COLLECTION_SIZE = 100 as const;

export function boundedStringSchema(max: number) {
  return z.string().trim().min(1).max(max);
}

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string().max(10_000),
    z.number().finite(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema).max(MAX_JSON_COLLECTION_SIZE),
    z.record(z.string().max(100), jsonValueSchema).refine((value) => Object.keys(value).length <= MAX_JSON_COLLECTION_SIZE),
  ]),
);

export const jsonObjectSchema = z.record(z.string().max(100), jsonValueSchema).refine(
  (value) => Object.keys(value).length <= MAX_JSON_COLLECTION_SIZE,
);
