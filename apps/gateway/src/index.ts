import { loadGatewayConfig, ConfigurationError } from "./config.js";
import { createGatewayServer } from "./server.js";

let shutdownStarted = false;

async function main(): Promise<void> {
  let config;
  try {
    config = loadGatewayConfig();
  } catch (error) {
    if (error instanceof ConfigurationError) {
      process.stderr.write(`${error.message}\n`);
    } else {
      process.stderr.write("Unable to initialize gateway configuration.\n");
    }
    process.exitCode = 1;
    return;
  }

  const gateway = createGatewayServer(config);

  async function shutdown(): Promise<void> {
    if (shutdownStarted) return;
    shutdownStarted = true;
    try {
      await gateway.stop();
      process.exitCode = 0;
    } catch {
      process.exitCode = 1;
    }
  }

  process.once("SIGINT", () => void shutdown());
  process.once("SIGTERM", () => void shutdown());

  try {
    await gateway.start();
  } catch (error) {
    process.stderr.write(
      `Gateway failed to start: ${error instanceof Error ? error.message : "Unknown error"}\n`,
    );
    process.exitCode = 1;
  }
}

void main();
