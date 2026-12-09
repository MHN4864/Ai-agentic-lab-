import {
  gatewayEnvironmentSchema,
  formatEnvironmentErrors,
  parseEnvironment,
  type GatewayEnvironment,
} from "@agent-workforce/config";

class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

function loadGatewayConfig(
  environment: NodeJS.ProcessEnv = process.env,
): GatewayEnvironment {
  const result = parseEnvironment(gatewayEnvironmentSchema, environment);
  if (!result.success) {
    throw new ConfigurationError(
      `Invalid gateway configuration: ${formatEnvironmentErrors(result.errors)}`,
    );
  }
  return result.data;
}

export { ConfigurationError, loadGatewayConfig };
