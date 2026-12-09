import assert from "node:assert/strict";
import test from "node:test";
import { createApiServer } from "../src/server.ts";
import { loadApiConfig, ConfigurationError } from "../src/config.ts";

const config = {
  NODE_ENV: "test" as const,
  API_HOST: "127.0.0.1",
  API_PORT: 3001,
  API_BODY_LIMIT_BYTES: 1024,
  API_LOG_LEVEL: "silent" as const,
};

test("health endpoint returns application health", async () => {
  const server = createApiServer(config, async () => false);
  const response = await server.inject({ method: "GET", url: "/health" });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(response.body), {
    status: "healthy",
    application: "api",
  });
  await server.close();
});

test("readiness reports ready only when the database is available", async () => {
  const server = createApiServer(config, async () => true);
  const response = await server.inject({ method: "GET", url: "/ready" });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(response.body), {
    status: "ready",
    application: "api",
    initialized: true,
    database: "available",
  });
  await server.close();
});

test("readiness is unavailable when PostgreSQL is unavailable", async () => {
  const server = createApiServer(config, async () => false);
  const response = await server.inject({ method: "GET", url: "/ready" });
  assert.equal(response.statusCode, 503);
  assert.deepEqual(JSON.parse(response.body), {
    status: "not-ready",
    application: "api",
    initialized: true,
    database: "unavailable",
  });
  await server.close();
});

test("health remains available while database readiness is unavailable", async () => {
  const server = createApiServer(config, async () => false);
  const response = await server.inject({ method: "GET", url: "/health" });
  assert.equal(response.statusCode, 200);
  assert.equal(JSON.parse(response.body).status, "healthy");
  await server.close();
});

test("API metadata endpoint returns v1 metadata", async () => {
  const server = createApiServer(config, async () => true);
  const response = await server.inject({ method: "GET", url: "/api/v1" });
  assert.equal(response.statusCode, 200);
  assert.equal(JSON.parse(response.body).apiVersion, "v1");
  await server.close();
});

test("unknown routes use a consistent error response", async () => {
  const server = createApiServer(config, async () => true);
  const response = await server.inject({ method: "GET", url: "/unknown" });
  assert.equal(response.statusCode, 404);
  const body = JSON.parse(response.body);
  assert.equal(body.error.code, "NOT_FOUND");
  assert.ok(body.error.requestId);
  await server.close();
});

test("invalid API configuration is rejected with a clear error", () => {
  assert.throws(
    () =>
      loadApiConfig({
        NODE_ENV: "development",
        API_PORT: "70000",
        API_BODY_LIMIT_BYTES: "1",
      }),
    ConfigurationError,
  );
});

test("invalid database configuration is rejected before startup", async () => {
  const { databaseEnvironmentSchema, parseEnvironment } = await import(
    "@agent-workforce/config"
  );
  const result = parseEnvironment(databaseEnvironmentSchema, {
    NODE_ENV: "test",
    DATABASE_URL: "not-a-url",
    DATABASE_POOL_MAX: "0",
  });
  assert.equal(result.success, false);
});
