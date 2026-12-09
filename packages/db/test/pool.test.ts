import assert from "node:assert/strict";
import test from "node:test";
import { databaseEnvironmentSchema } from "@agent-workforce/config";
import { createLogger } from "@agent-workforce/shared";
import {
  closeDatabasePool,
  createDatabasePool,
  getDatabasePool,
} from "../src/index.ts";

test("database pool initializes once and shuts down cleanly", async () => {
  const config = databaseEnvironmentSchema.parse({
    DATABASE_URL: "postgresql://local:local@127.0.0.1:5432/local_test",
  });
  const logger = createLogger({ application: "db-pool-test", level: "silent" });

  const pool = createDatabasePool(config, logger);
  assert.equal(getDatabasePool(), pool);
  assert.throws(() => createDatabasePool(config, logger), /already been initialized/);

  await closeDatabasePool();
  assert.throws(() => getDatabasePool(), /not been initialized/);
});
