import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Pool, PoolClient } from "pg";
import type { Logger } from "@agent-workforce/shared";

type MigrationFile = {
  version: string;
  name: string;
  path: string;
  sql: string;
  transactional: boolean;
};

type MigrationStatus = {
  version: string;
  name: string;
  appliedAt: Date;
};

const migrationFilename = /^(\d{3,})_([a-z0-9][a-z0-9_-]*)\.sql$/;
const defaultMigrationTable = "schema_migrations";

function assertMigrationTableName(tableName: string): void {
  if (!/^schema_migrations(?:_[a-z0-9_]+)?$/.test(tableName)) {
    throw new Error("Invalid migration tracking table name.");
  }
}

async function loadMigrationFiles(directory: string): Promise<MigrationFile[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const filenames = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".sql"))
    .map((entry) => entry.name)
    .sort((left, right) => {
      const leftVersion = migrationFilename.exec(left)?.[1];
      const rightVersion = migrationFilename.exec(right)?.[1];
      if (leftVersion && rightVersion) {
        return Number(leftVersion) - Number(rightVersion);
      }
      return left.localeCompare(right, "en");
    });
  const migrations: MigrationFile[] = [];
  const versions = new Set<string>();

  for (const filename of filenames) {
    const match = migrationFilename.exec(filename);
    if (!match) {
      throw new Error(`Invalid migration filename: ${filename}`);
    }
    const [, version, name] = match;
    const numericVersion = Number(version);
    if (!Number.isSafeInteger(numericVersion)) {
      throw new Error(`Migration version exceeds the safe integer range: ${version}`);
    }
    const normalizedVersion = String(numericVersion);
    if (versions.has(normalizedVersion)) {
      throw new Error(`Duplicate migration version: ${version}`);
    }
    versions.add(normalizedVersion);
    const path = join(directory, filename);
    const sql = await readFile(path, "utf8");
    const transactional = !/^--\s*migrate:transaction=false\s*$/i.test(sql);
    migrations.push({ version, name, path, sql, transactional });
  }

  for (let index = 1; index < migrations.length; index += 1) {
    const previous = Number(migrations[index - 1].version);
    const current = Number(migrations[index].version);
    if (current !== previous + 1) {
      throw new Error(
        `Migration sequence has a gap between ${migrations[index - 1].version} and ${migrations[index].version}.`,
      );
    }
  }

  return migrations;
}

async function ensureMigrationTable(
  client: PoolClient,
  tableName = defaultMigrationTable,
): Promise<void> {
  assertMigrationTableName(tableName);
  await client.query(`
    CREATE TABLE IF NOT EXISTS "${tableName}" (
      version text PRIMARY KEY,
      name text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

async function getMigrationStatus(
  pool: Pool,
  directory: string,
  tableName = defaultMigrationTable,
): Promise<{ available: MigrationFile[]; applied: MigrationStatus[] }> {
  assertMigrationTableName(tableName);
  const available = await loadMigrationFiles(directory);
  const client = await pool.connect();
  try {
    await ensureMigrationTable(client, tableName);
    const result = await client.query<MigrationStatus>(
      `SELECT version, name, applied_at AS "appliedAt" FROM "${tableName}" ORDER BY version`,
    );
    return { available, applied: result.rows };
  } finally {
    client.release();
  }
}

async function applyMigrations(
  pool: Pool,
  directory: string,
  logger: Logger,
  tableName = defaultMigrationTable,
): Promise<string[]> {
  assertMigrationTableName(tableName);
  const available = await loadMigrationFiles(directory);
  const client = await pool.connect();
  const appliedVersions: string[] = [];
  let lockAcquired = false;

  try {
    await client.query("SELECT pg_advisory_lock(hashtext($1))", [
      `agent-workforce:${tableName}`,
    ]);
    lockAcquired = true;
    await ensureMigrationTable(client, tableName);
    const appliedResult = await client.query<{ version: string; name: string }>(
      `SELECT version, name FROM "${tableName}" ORDER BY version`,
    );
    const applied = new Map(
      appliedResult.rows.map((row) => [row.version, row.name]),
    );

    for (const migration of available) {
      const previousName = applied.get(migration.version);
      if (previousName !== undefined) {
        if (previousName !== migration.name) {
          throw new Error(
            `Migration ${migration.version} is recorded as "${previousName}" but the file is named "${migration.name}".`,
          );
        }
        continue;
      }

      logger.info(
        { migrationVersion: migration.version, migrationName: migration.name },
        "applying database migration",
      );

      if (migration.transactional) {
        await client.query("BEGIN");
        try {
          await client.query(migration.sql);
          await client.query(
            `INSERT INTO "${tableName}" (version, name) VALUES ($1, $2)`,
            [migration.version, migration.name],
          );
          await client.query("COMMIT");
        } catch (error) {
          try {
            await client.query("ROLLBACK");
          } catch (rollbackError) {
            const code =
              typeof rollbackError === "object" &&
              rollbackError !== null &&
              "code" in rollbackError
                ? String(rollbackError.code)
                : "ROLLBACK_FAILED";
            logger.error(
              { migrationVersion: migration.version, code },
              "failed migration rollback also failed",
            );
          }
          throw error;
        }
      } else {
        logger.warn(
          { migrationVersion: migration.version },
          "applying explicitly non-transactional migration",
        );
        await client.query(migration.sql);
        await client.query(
          `INSERT INTO "${tableName}" (version, name) VALUES ($1, $2)`,
          [migration.version, migration.name],
        );
      }
      appliedVersions.push(migration.version);
    }
  } finally {
    if (lockAcquired) {
      try {
        await client.query("SELECT pg_advisory_unlock(hashtext($1))", [
          `agent-workforce:${tableName}`,
        ]);
      } finally {
        client.release();
      }
    } else {
      client.release();
    }
  }

  return appliedVersions;
}

async function validateMigrations(directory: string): Promise<string[]> {
  const migrations = await loadMigrationFiles(directory);
  return migrations.map(({ version, name }) => `${version}_${name}`);
}

export {
  applyMigrations,
  defaultMigrationTable,
  getMigrationStatus,
  loadMigrationFiles,
  validateMigrations,
};
export type { MigrationFile, MigrationStatus };
