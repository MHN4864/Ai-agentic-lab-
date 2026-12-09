import { resolve } from "node:path";
import {
  databaseEnvironmentSchema,
  formatEnvironmentErrors,
  parseEnvironment,
} from "@agent-workforce/config";
import { createLogger } from "@agent-workforce/shared";
import { closeDatabasePool, createDatabasePool } from "./index.js";
import {
  applyMigrations,
  getMigrationStatus,
  validateMigrations,
} from "./migrations.js";

const [command = "up", suppliedDirectory] = process.argv.slice(2);
const migrationsDirectory = resolve(
  suppliedDirectory ?? process.env.MIGRATIONS_DIR ?? "db/migrations",
);

async function main(): Promise<void> {
  if (command === "validate") {
    const files = await validateMigrations(migrationsDirectory);
    process.stdout.write(
      files.length ? `${files.join("\n")}\n` : "No migration files found.\n",
    );
    return;
  }

  if (command !== "up" && command !== "status") {
    throw new Error("Usage: migrate-cli.js [up|status|validate] [directory]");
  }

  const parsed = parseEnvironment(databaseEnvironmentSchema);
  if (!parsed.success) {
    throw new Error(
      `Invalid database configuration: ${formatEnvironmentErrors(parsed.errors)}`,
    );
  }

  const logger = createLogger({
    application: "db-migrations",
    environment: process.env.NODE_ENV,
  });
  createDatabasePool(parsed.data, logger);
  const pool = (await import("./index.js")).getDatabasePool();

  try {
    if (command === "up") {
      const applied = await applyMigrations(
        pool,
        migrationsDirectory,
        logger,
      );
      process.stdout.write(
        applied.length
          ? `Applied migrations: ${applied.join(", ")}\n`
          : "No pending migrations.\n",
      );
      return;
    }

    const status = await getMigrationStatus(pool, migrationsDirectory);
    const appliedVersions = new Set(status.applied.map((item) => item.version));
    for (const migration of status.available) {
      process.stdout.write(
        `${migration.version}_${migration.name} ${appliedVersions.has(migration.version) ? "applied" : "pending"}\n`,
      );
    }
    if (status.available.length === 0) {
      process.stdout.write("No migration files found.\n");
    }
  } finally {
    await closeDatabasePool();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown migration error";
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
