import assert from "node:assert/strict";
import test from "node:test";
import { loadWorkerConfig, ConfigurationError } from "../src/config.ts";
import { createWorkerRuntime } from "../src/runtime.ts";

test("worker runtime reports not-configured infrastructure state", async () => {
  const config = {
    NODE_ENV: "test" as const,
    WORKER_LOG_LEVEL: "silent" as const,
    WORKER_HEALTH_INTERVAL_MS: 1000,
    WORKER_SHUTDOWN_TIMEOUT_MS: 100,
  };
  const worker = createWorkerRuntime(config);

  worker.start();
  assert.deepEqual(worker.status(), {
    application: "worker",
    status: "running",
    backgroundJobs: "not-configured",
  });

  await worker.stop();
  assert.equal(worker.status().status, "stopped");
});

test("invalid worker configuration is rejected", () => {
  assert.throws(
    () =>
      loadWorkerConfig({
        NODE_ENV: "development",
        WORKER_HEALTH_INTERVAL_MS: "1",
        WORKER_SHUTDOWN_TIMEOUT_MS: "no",
      }),
    ConfigurationError,
  );
});
