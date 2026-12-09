import {
  workerEnvironmentSchema,
  formatEnvironmentErrors,
  parseEnvironment,
  type WorkerEnvironment,
} from "@agent-workforce/config";

class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

function loadWorkerConfig(
  environment: NodeJS.ProcessEnv = process.env,
): WorkerEnvironment {
  const result = parseEnvironment(workerEnvironmentSchema, environment);
  if (!result.success) {
    throw new ConfigurationError(
      `Invalid worker configuration: ${formatEnvironmentErrors(result.errors)}`,
    );
  }
  return result.data;
}

export { ConfigurationError, loadWorkerConfig };
