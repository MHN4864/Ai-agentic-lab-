import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  databaseEnvironmentSchema,
  formatEnvironmentErrors,
  parseEnvironment,
} from "@agent-workforce/config";
import { createLogger } from "@agent-workforce/shared";
import { closeDatabasePool, createDatabasePool } from "./index.js";

const seedsDirectory = resolve(
  process.env.SEEDS_DIR ?? "db/seeds",
);

async function main(): Promise<void> {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Database seeds may only run when NODE_ENV=development.");
  }
  const parsed = parseEnvironment(databaseEnvironmentSchema);
  if (!parsed.success) {
    throw new Error(
      `Invalid database configuration: ${formatEnvironmentErrors(parsed.errors)}`,
    );
  }
  const databaseHost = new URL(parsed.data.DATABASE_URL).hostname;
  if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(databaseHost)) {
    throw new Error("Development seeds are restricted to a local PostgreSQL host.");
  }

  const files = (await readdir(seedsDirectory, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && /^\d{3,}_[a-z0-9][a-z0-9_-]*\.sql$/.test(entry.name))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, "en"));
  if (files.length === 0) {
    process.stdout.write("No development seed files found.\n");
    return;
  }

  const logger = createLogger({
    application: "db-seeds",
    environment: process.env.NODE_ENV,
  });
  const pool = createDatabasePool(parsed.data, logger);
  try {
    for (const filename of files) {
      const sql = await readFile(resolve(seedsDirectory, filename), "utf8");
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query(sql);
        await client.query("COMMIT");
        logger.info({ seed: filename }, "development seed applied");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    }
  } finally {
    await closeDatabasePool();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown seed error";
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
