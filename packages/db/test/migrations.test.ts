import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  loadMigrationFiles,
  validateMigrations,
} from "../src/migrations.ts";

test("migration validation sorts by numeric version", async () => {
  const directory = await mkdtemp(join(tmpdir(), "migration-order-"));
  try {
    await writeFile(join(directory, "1000_last.sql"), "SELECT 1;");
    await writeFile(join(directory, "999_previous.sql"), "SELECT 1;");
    const migrations = await loadMigrationFiles(directory);
    assert.deepEqual(
      migrations.map(({ version }) => version),
      ["999", "1000"],
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("migration validation rejects gaps and duplicate numeric versions", async () => {
  const directory = await mkdtemp(join(tmpdir(), "migration-invalid-"));
  try {
    await writeFile(join(directory, "001_first.sql"), "SELECT 1;");
    await writeFile(join(directory, "003_third.sql"), "SELECT 1;");
    await assert.rejects(validateMigrations(directory), /sequence has a gap/);

    await rm(join(directory, "003_third.sql"));
    await writeFile(join(directory, "0001_duplicate.sql"), "SELECT 1;");
    await assert.rejects(validateMigrations(directory), /Duplicate migration version/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("migration validation rejects malformed SQL filenames", async () => {
  const directory = await mkdtemp(join(tmpdir(), "migration-filename-"));
  try {
    await writeFile(join(directory, "initial.sql"), "SELECT 1;");
    await assert.rejects(validateMigrations(directory), /Invalid migration filename/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
