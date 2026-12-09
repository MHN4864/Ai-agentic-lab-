import pino, { type Logger, type LoggerOptions } from "pino";

type CreateLoggerOptions = {
  application: string;
  level?: string;
  environment?: string;
};

function createLogger(options: CreateLoggerOptions): Logger {
  const loggerOptions: LoggerOptions = {
    name: options.application,
    level: options.level ?? "info",
    base: {
      application: options.application,
      environment: options.environment ?? "development",
    },
  };

  if ((options.environment ?? "development") === "development") {
    loggerOptions.transport = {
      target: "pino-pretty",
      options: { colorize: true, translateTime: "SYS:standard" },
    };
  }

  return pino(loggerOptions);
}

export { createLogger };
export type { CreateLoggerOptions, Logger };
