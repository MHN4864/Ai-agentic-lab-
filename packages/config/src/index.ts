import { z, type ZodType } from "zod";

type ParseEnvironmentResult<T> =
  | { success: true; data: T }
  | { success: false; errors: Record<string, string[]> };

function parseEnvironment<T>(
  schema: ZodType<T>,
  environment: NodeJS.ProcessEnv = process.env,
): ParseEnvironmentResult<T> {
  const result = schema.safeParse(environment);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: Record<string, string[]> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
    errors[key] ??= [];
    errors[key].push(issue.message);
  }

  return { success: false, errors };
}

function formatEnvironmentErrors(errors: Record<string, string[]>): string {
  return Object.entries(errors)
    .map(([key, messages]) => `${key}: ${messages.join("; ")}`)
    .join(" | ");
}

const logLevelSchema = z.enum([
  "fatal",
  "error",
  "warn",
  "info",
  "debug",
  "trace",
  "silent",
]);

const apiEnvironmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_HOST: z.string().trim().min(1).default("127.0.0.1"),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  API_BODY_LIMIT_BYTES: z.coerce.number().int().min(1024).max(10_485_760).default(1_048_576),
  API_LOG_LEVEL: logLevelSchema.default("info"),
});

const gatewayEnvironmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  GATEWAY_HOST: z.string().trim().min(1).default("127.0.0.1"),
  GATEWAY_PORT: z.coerce.number().int().min(1).max(65535).default(3002),
  GATEWAY_MAX_MESSAGE_BYTES: z.coerce.number().int().min(1024).max(10_485_760).default(262_144),
  GATEWAY_LOG_LEVEL: logLevelSchema.default("info"),
});

const workerEnvironmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  WORKER_LOG_LEVEL: logLevelSchema.default("info"),
  WORKER_HEALTH_INTERVAL_MS: z.coerce.number().int().min(1000).max(3_600_000).default(30_000),
  WORKER_SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().min(100).max(300_000).default(10_000),
});

const databaseEnvironmentSchema = z.object({
  DATABASE_URL: z
    .string()
    .trim()
    .url()
    .refine(
      (value) => /^postgres(?:ql)?:\/\//i.test(value),
      { message: "Must use a PostgreSQL connection URL." },
    ),
  DATABASE_APPLICATION_NAME: z.string().trim().min(1).max(63).default("agent-workforce-api"),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
  DATABASE_CONNECTION_TIMEOUT_MS: z.coerce.number().int().min(100).max(120_000).default(5_000),
  DATABASE_IDLE_TIMEOUT_MS: z.coerce.number().int().min(1_000).max(600_000).default(30_000),
});

type ApiEnvironment = z.infer<typeof apiEnvironmentSchema>;
type GatewayEnvironment = z.infer<typeof gatewayEnvironmentSchema>;
type WorkerEnvironment = z.infer<typeof workerEnvironmentSchema>;
type DatabaseEnvironment = z.infer<typeof databaseEnvironmentSchema>;

export {
  apiEnvironmentSchema,
  gatewayEnvironmentSchema,
  workerEnvironmentSchema,
  databaseEnvironmentSchema,
  formatEnvironmentErrors,
  parseEnvironment,
};
export type {
  ApiEnvironment,
  GatewayEnvironment,
  WorkerEnvironment,
  DatabaseEnvironment,
  ParseEnvironmentResult,
};
