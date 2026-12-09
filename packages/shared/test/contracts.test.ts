import assert from "node:assert/strict";
import test from "node:test";
import {
  uuidSchema, externalIdSchema, timestampSchema, organizationIdSchema,
  taskStatusSchema, actorSchema, successResponseSchema, errorResponseSchema,
  cursorPaginationRequestSchema, platformEventEnvelopeSchema, usageEventSchema,
  usageMeasurementSchema, executionResultSchema,
} from "../dist/index.js";

const uuid = "550e8400-e29b-41d4-a716-446655440000";
const timestamp = "2026-12-10T10:00:00Z";

test("validates internal and opaque identifiers", () => {
  assert.equal(uuidSchema.safeParse(uuid).success, true);
  assert.equal(uuidSchema.safeParse("not-a-uuid").success, false);
  assert.equal(organizationIdSchema.safeParse(uuid).success, true);
  assert.equal(externalIdSchema.safeParse("openclaw-run_ABC-123").success, true);
  assert.equal(externalIdSchema.safeParse("x".repeat(256)).success, false);
});

test("validates timestamps and domain statuses", () => {
  assert.equal(timestampSchema.safeParse(timestamp).success, true);
  assert.equal(timestampSchema.safeParse("yesterday").success, false);
  assert.equal(taskStatusSchema.safeParse("awaiting-review").success, true);
  assert.equal(taskStatusSchema.safeParse("completed").success, false);
});

test("validates actor discriminants", () => {
  assert.equal(actorSchema.safeParse({ category: "human", userId: uuid }).success, true);
  assert.equal(actorSchema.safeParse({ category: "agent", agentId: uuid }).success, true);
  assert.equal(actorSchema.safeParse({ category: "human" }).success, false);
  assert.equal(actorSchema.safeParse({ category: "agent", agentId: "bad" }).success, false);
});

test("validates API success and error responses", () => {
  assert.equal(successResponseSchema.safeParse({ success: true, data: {}, requestId: uuid }).success, true);
  assert.equal(errorResponseSchema.safeParse({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid request data" }, requestId: uuid }).success, true);
  assert.equal(errorResponseSchema.safeParse({ success: false, error: { code: "unknown", message: "bad" } }).success, false);
});

test("bounds cursor pagination", () => {
  assert.equal(cursorPaginationRequestSchema.safeParse({ limit: 50 }).success, true);
  assert.equal(cursorPaginationRequestSchema.safeParse({ limit: 101 }).success, false);
  assert.equal(cursorPaginationRequestSchema.safeParse({ limit: 0 }).success, false);
});

test("supports partial telemetry and distinguishes explicit zero", () => {
  assert.equal(usageMeasurementSchema.safeParse({ availability: "reported", value: 0 }).success, true);
  assert.equal(usageMeasurementSchema.safeParse({ availability: "unavailable" }).success, true);
  assert.equal(usageMeasurementSchema.safeParse({ availability: "reported" }).success, false);
  assert.equal(usageMeasurementSchema.safeParse({ availability: "reported", value: -1 }).success, false);

  const usage = {
    id: uuid, organizationId: uuid, agentId: uuid, gatewayInstallationId: uuid,
    outputTokens: { availability: "reported", value: 25 },
    reportedCost: { availability: "unavailable" }, observedAt: timestamp,
    semantics: "unknown", source: "unknown", completeness: "partial", valueType: "reported",
  };
  assert.equal(usageEventSchema.safeParse(usage).success, true);
  assert.equal(usageEventSchema.safeParse({ ...usage, reportedCost: { availability: "reported", amount: "1.234" } }).success, false);
  assert.equal(usageEventSchema.safeParse({ ...usage, reportedCost: { availability: "reported", amount: "1.234", currency: "USD" } }).success, true);
});

test("validates execution results and rejects executable metadata", () => {
  assert.equal(executionResultSchema.safeParse({ executionId: uuid, status: "succeeded", textOutput: "Synthetic result", reportedAt: timestamp }).success, true);
  assert.equal(executionResultSchema.safeParse({ executionId: uuid, status: "failed", structuredOutput: { function: () => undefined }, reportedAt: timestamp }).success, false);
});

test("validates platform event source and event identities distinctly", () => {
  const event = {
    eventId: uuid, eventType: "execution.progress", eventSchemaVersion: 1,
    occurredAt: timestamp, organizationId: uuid,
    actor: { category: "connector", connectorId: uuid },
    resource: { type: "execution", id: uuid },
    sourceEventId: "source-event-123", sourceSequence: { scope: "run", scopeId: "run-123", sequence: 7 },
    payload: { percent: 50 },
  };
  assert.equal(platformEventEnvelopeSchema.safeParse(event).success, true);
  assert.equal(platformEventEnvelopeSchema.safeParse({ ...event, sourceSequence: undefined }).success, true);
  assert.equal(platformEventEnvelopeSchema.safeParse({ ...event, eventSchemaVersion: 2 }).success, false);
});
