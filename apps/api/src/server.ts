import fastify, {
  type FastifyError,
  type FastifyInstance,
  type FastifyReply,
  type FastifyRequest,
} from "fastify";
import type { ApiEnvironment } from "@agent-workforce/config";

type ApiServer = FastifyInstance;

function createApiServer(
  config: ApiEnvironment,
  checkDatabaseConnection: () => Promise<boolean>,
): ApiServer {
  const server = fastify({
    bodyLimit: config.API_BODY_LIMIT_BYTES,
    requestIdHeader: "x-request-id",
    logger: {
      level: config.API_LOG_LEVEL,
      base: {
        application: "api",
        environment: config.NODE_ENV,
      },
      redact: {
        paths: [
          "req.headers.authorization",
          "req.headers.cookie",
          "*.password",
          "*.token",
          "*.secret",
        ],
        censor: "[REDACTED]",
      },
    },
  });

  server.setErrorHandler(
    (
      error: FastifyError,
      request: FastifyRequest,
      reply: FastifyReply,
    ) => {
      const statusCode =
        typeof error.statusCode === "number" &&
        error.statusCode >= 400 &&
        error.statusCode < 600
          ? error.statusCode
          : 500;

      const response: Record<string, unknown> = {
        error: {
          code:
            statusCode === 404
              ? "NOT_FOUND"
              : error.code ?? "INTERNAL_ERROR",
          message:
            statusCode === 500
              ? "An unexpected error occurred."
              : error.message,
          requestId: request.id,
        },
      };

      reply.status(statusCode).send(response);
    },
  );

  server.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      error: {
        code: "NOT_FOUND",
        message: "The requested resource was not found.",
        requestId: request.id,
      },
    });
  });

  server.addHook("onRequest", async (request) => {
    request.log.info(
      {
        requestId: request.id,
        method: request.method,
        url: request.url,
      },
      "request received",
    );
  });

  server.addHook("onResponse", async (request, reply) => {
    request.log.info(
      {
        requestId: request.id,
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        responseTimeMs: reply.elapsedTime,
      },
      "request completed",
    );
  });

  server.get("/health", async () => ({
    status: "healthy",
    application: "api",
  }));

  server.get("/ready", async (_request, reply) => {
    const databaseReady = await checkDatabaseConnection();
    if (!databaseReady) {
      reply.status(503);
    }
    return {
      status: databaseReady ? "ready" : "not-ready",
      application: "api",
      initialized: true,
      database: databaseReady ? "available" : "unavailable",
    };
  });

  server.get("/api/v1", async () => ({
    name: "Agent Workforce API",
    application: "api",
    apiVersion: "v1",
  }));

  return server;
}

export { createApiServer };
export type { ApiServer };
