import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";
import type { DatabaseEnvironment } from "@agent-workforce/config";
import type { Logger } from "@agent-workforce/shared";

type DatabasePool = Pool;

let activePool: Pool | undefined;
let activeLogger: Logger | undefined;

function createDatabasePool(
  config: DatabaseEnvironment,
  logger: Logger,
): DatabasePool {
  if (activePool) {
    throw new Error("Database pool has already been initialized.");
  }

  const pool = new Pool({
    connectionString: config.DATABASE_URL,
    max: config.DATABASE_POOL_MAX,
    connectionTimeoutMillis: config.DATABASE_CONNECTION_TIMEOUT_MS,
    idleTimeoutMillis: config.DATABASE_IDLE_TIMEOUT_MS,
    application_name: config.DATABASE_APPLICATION_NAME,
  });

  pool.on("error", (error: NodeJS.ErrnoException) => {
    logger.error(
      { code: error.code ?? "DATABASE_POOL_ERROR" },
      "idle database connection failed",
    );
  });

  activePool = pool;
  activeLogger = logger;
  return pool;
}

function getDatabasePool(): DatabasePool {
  if (!activePool) {
    throw new Error("Database pool has not been initialized.");
  }
  return activePool;
}

async function verifyDatabaseConnection(pool = getDatabasePool()): Promise<boolean> {
  try {
    await pool.query("SELECT 1");
    return true;
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "DATABASE_UNAVAILABLE";
    activeLogger?.warn({ code }, "database connectivity check failed");
    return false;
  }
}

async function closeDatabasePool(): Promise<void> {
  if (!activePool) return;
  const pool = activePool;
  activePool = undefined;
  activeLogger = undefined;
  await pool.end();
}

async function query<Row extends QueryResultRow = QueryResultRow>(
  text: string,
  values: readonly unknown[] = [],
  pool = getDatabasePool(),
): Promise<QueryResult<Row>> {
  return pool.query<Row>(text, [...values]);
}

async function withTransaction<T>(
  operation: (client: PoolClient) => Promise<T>,
  pool = getDatabasePool(),
): Promise<T> {
  const client = await pool.connect();
  let connectionInvalid = false;
  try {
    await client.query("BEGIN");
    const result = await operation(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      connectionInvalid = true;
      const code =
        typeof rollbackError === "object" &&
        rollbackError !== null &&
        "code" in rollbackError
          ? String(rollbackError.code)
          : "ROLLBACK_FAILED";
      activeLogger?.error({ code }, "database transaction rollback failed");
    }
    throw error;
  } finally {
    client.release(
      connectionInvalid ? new Error("Transaction rollback failed") : undefined,
    );
  }
}

export {
  closeDatabasePool,
  createDatabasePool,
  getDatabasePool,
  query,
  verifyDatabaseConnection,
  withTransaction,
};
export type { DatabasePool };
