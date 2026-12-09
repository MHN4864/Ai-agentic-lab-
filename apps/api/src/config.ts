import {
  apiEnvironmentSchema,
  formatEnvironmentErrors,
  parseEnvironment,
  type ApiEnvironment,
} from "@agent-workforce/config";

class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

function loadApiConfig(environment: NodeJS.ProcessEnv = process.env): ApiEnvironment {
  const result = parseEnvironment(apiEnvironmentSchema, environment);
  if (!result.success) {
    throw new ConfigurationError(
      `Invalid API configuration: ${formatEnvironmentErrors(result.errors)}`,
    );
  }
  return result.data;
}

export { ConfigurationError, loadApiConfig };
