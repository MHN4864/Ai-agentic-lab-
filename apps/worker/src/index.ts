import { loadWorkerConfig, ConfigurationError } from "./config.js";
import { createWorkerRuntime } from "./runtime.js";

let shutdownStarted = false;

async function main(): Promise<void> {
  let config;
  try {
    config = loadWorkerConfig();
  } catch (error) {
    if (error instanceof ConfigurationError) {
      process.stderr.write(`${error.message}\n`);
    } else {
      process.stderr.write("Unable to initialize worker configuration.\n");
    }
    process.exitCode = 1;
    return;
  }

  const worker = createWorkerRuntime(config);

  async function shutdown(): Promise<void> {
    if (shutdownStarted) return;
    shutdownStarted = true;
    process.removeAllListeners("uncaughtException");
    process.removeAllListeners("unhandledRejection");
    await worker.stop();
    process.exitCode = 0;
  }

  process.once("SIGINT", () => void shutdown());
  process.once("SIGTERM", () => void shutdown());

  process.once("uncaughtException", (error) => {
    process.stderr.write(
      `Worker uncaught exception: ${error.name}: ${error.message}\n`,
    );
    process.exitCode = 1;
    void shutdown();
  });

  process.once("unhandledRejection", (reason) => {
    const message =
      reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason);
    process.stderr.write(`Worker unhandled rejection: ${message}\n`);
    process.exitCode = 1;
    void shutdown();
  });

  worker.start();
}

void main();
