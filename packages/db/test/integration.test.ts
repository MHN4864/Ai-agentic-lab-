import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { Pool } from "pg";
import { databaseEnvironmentSchema } from "@agent-workforce/config";
import { createLogger } from "@agent-workforce/shared";
import {
  closeDatabasePool,
  createDatabasePool,
  getDatabasePool,
  verifyDatabaseConnection,
  withTransaction,
} from "../src/index.ts";
import {
  applyMigrations,
  getMigrationStatus,
  validateMigrations,
} from "../src/migrations.ts";

const databaseUrl = process.env.DATABASE_TEST_URL;
const parsedDatabaseUrl = databaseUrl ? new URL(databaseUrl) : undefined;
const safeTestDatabase =
  parsedDatabaseUrl !== undefined &&
  /(?:^|_)test$/i.test(parsedDatabaseUrl.pathname.slice(1));
const integrationOptions = {
  skip: databaseUrl
    ? safeTestDatabase
      ? false
      : "DATABASE_TEST_URL must identify a dedicated database ending in _test or test"
    : "Set DATABASE_TEST_URL to an isolated PostgreSQL test database",
};

test("PostgreSQL connection, transactions, migrations, and cleanup", integrationOptions, async () => {
  assert.ok(databaseUrl);
  const config = databaseEnvironmentSchema.parse({
    DATABASE_URL: databaseUrl,
    DATABASE_POOL_MAX: "3",
    DATABASE_CONNECTION_TIMEOUT_MS: "1000",
    DATABASE_IDLE_TIMEOUT_MS: "1000",
  });
  const logger = createLogger({ application: "db-integration-test", level: "silent" });
  const pool = createDatabasePool(config, logger);
  const tableSuffix = randomUUID().replaceAll("-", "");
  const valueTable = `step04_values_${tableSuffix}`;
  const trackerTable = `schema_migrations_test_${tableSuffix}`;
  const directory = await mkdtemp(join(tmpdir(), "agent-workforce-migrations-"));
  const migrationDirectory = join(directory, "success");
  const failingDirectory = join(directory, "failure");
  await mkdir(migrationDirectory);
  await mkdir(failingDirectory);

  try {
    assert.equal(await verifyDatabaseConnection(pool), true);

    await pool.query(`CREATE TABLE "${valueTable}" (value text NOT NULL)`);
    const committed = await withTransaction(async (client) => {
      await client.query(`INSERT INTO "${valueTable}" (value) VALUES ($1)`, [
        "committed",
      ]);
      return client.query<{ value: string }>(
        `SELECT value FROM "${valueTable}"`,
      );
    }, pool);
    assert.equal(committed.rows[0]?.value, "committed");

    await assert.rejects(
      withTransaction(async (client) => {
        await client.query(`INSERT INTO "${valueTable}" (value) VALUES ($1)`, [
          "rolled-back",
        ]);
        throw new Error("intentional rollback");
      }, pool),
      /intentional rollback/,
    );
    const rows = await pool.query<{ value: string }>(
      `SELECT value FROM "${valueTable}" ORDER BY value`,
    );
    assert.deepEqual(rows.rows.map((row) => row.value), ["committed"]);

    await writeFile(
      join(migrationDirectory, "001_create_test_table.sql"),
      `CREATE TABLE "${valueTable}_migration" (value integer NOT NULL);`,
    );
    await writeFile(
      join(migrationDirectory, "002_insert_test_value.sql"),
      `INSERT INTO "${valueTable}_migration" (value) VALUES (2);`,
    );
    assert.deepEqual(await validateMigrations(migrationDirectory), [
      "001_create_test_table",
      "002_insert_test_value",
    ]);

    assert.deepEqual(
      await applyMigrations(pool, migrationDirectory, logger, trackerTable),
      ["001", "002"],
    );
    assert.deepEqual(
      await applyMigrations(pool, migrationDirectory, logger, trackerTable),
      [],
    );
    const status = await getMigrationStatus(pool, migrationDirectory, trackerTable);
    assert.deepEqual(
      status.applied.map((migration) => migration.version),
      ["001", "002"],
    );
    const order = await pool.query<{ value: number }>(
      `SELECT value FROM "${valueTable}_migration"`,
    );
    assert.deepEqual(order.rows.map((row) => row.value), [2]);

    await writeFile(
      join(failingDirectory, "001_create_failure_table.sql"),
      `CREATE TABLE "${valueTable}_failure" (value integer NOT NULL);`,
    );
    await writeFile(
      join(failingDirectory, "002_invalid_statement.sql"),
      "THIS IS NOT VALID SQL;",
    );
    await assert.rejects(
      applyMigrations(pool, failingDirectory, logger, `${trackerTable}_failure`),
    );
    const failedStatus = await getMigrationStatus(
      pool,
      failingDirectory,
      `${trackerTable}_failure`,
    );
    assert.deepEqual(
      failedStatus.applied.map((migration) => migration.version),
      ["001"],
    );

  } finally {
    await pool.query(`DROP TABLE IF EXISTS "${valueTable}_failure"`);
    await pool.query(`DROP TABLE IF EXISTS "${valueTable}_migration"`);
    await pool.query(`DROP TABLE IF EXISTS "${valueTable}"`);
    await pool.query(`DROP TABLE IF EXISTS "${trackerTable}_failure"`);
    await pool.query(`DROP TABLE IF EXISTS "${trackerTable}"`);
    await rm(directory, { recursive: true, force: true });
    await closeDatabasePool();
  }

  assert.throws(() => getDatabasePool(), /not been initialized/);

  const unavailablePool = new Pool({
    connectionString: "postgresql://localhost:1/unavailable_test",
    connectionTimeoutMillis: 100,
    max: 1,
  });
  const connectionResult = await unavailablePool
    .query("SELECT 1")
    .then(() => true)
    .catch(() => false);
  await unavailablePool.end();
  assert.equal(connectionResult, false);
});
