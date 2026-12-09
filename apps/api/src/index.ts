import { loadApiConfig, ConfigurationError } from "./config.js";
import { createApiServer } from "./server.js";
import {
  databaseEnvironmentSchema,
  formatEnvironmentErrors,
  parseEnvironment,
} from "@agent-workforce/config";
import {
  type DatabasePool,
  closeDatabasePool,
  createDatabasePool,
  verifyDatabaseConnection,
} from "@agent-workforce/db";
import { createLogger } from "@agent-workforce/shared";

let shutdownStarted = false;

async function main(): Promise<void> {
  let config;
  const logger = createLogger({
    application: "api",
    environment: process.env.NODE_ENV,
  });
  let pool: DatabasePool;
  try {
    config = loadApiConfig();
    const databaseConfig = parseEnvironment(databaseEnvironmentSchema);
    if (!databaseConfig.success) {
      throw new ConfigurationError(
        `Invalid database configuration: ${formatEnvironmentErrors(databaseConfig.errors)}`,
      );
    }
    pool = createDatabasePool(databaseConfig.data, logger);
  } catch (error) {
    if (error instanceof ConfigurationError) {
      process.stderr.write(`${error.message}\n`);
    } else {
      process.stderr.write("Unable to initialize API configuration.\n");
    }
    process.exitCode = 1;
    return;
  }

  const server = createApiServer(config, () => verifyDatabaseConnection(pool));

  async function shutdown(signal: NodeJS.Signals): Promise<void> {
    if (shutdownStarted) return;
    shutdownStarted = true;
    server.log.info({ signal }, "API shutdown initiated");
    try {
      await server.close();
    } catch (error) {
      server.log.error({ error }, "API shutdown failed");
      process.exitCode = 1;
    } finally {
      try {
        await closeDatabasePool();
      } catch (error) {
        server.log.error({ error }, "Database pool shutdown failed");
        process.exitCode = 1;
      }
    }
    if (process.exitCode !== 1) process.exitCode = 0;
  }

  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));

  try {
    await verifyDatabaseConnection(pool);
    await server.listen({ host: config.API_HOST, port: config.API_PORT });
  } catch (error) {
    server.log.fatal({ error }, "API failed to start");
    await closeDatabasePool();
    process.exitCode = 1;
  }
}

void main();
