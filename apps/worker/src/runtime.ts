import { createLogger } from "@agent-workforce/shared";
import type { WorkerEnvironment } from "@agent-workforce/config";

type WorkerStatus = {
  application: "worker";
  status: "starting" | "running" | "stopping" | "stopped";
  backgroundJobs: "not-configured";
};

type WorkerRuntime = {
  status: () => WorkerStatus;
  start: () => void;
  stop: () => Promise<void>;
};

function createWorkerRuntime(config: WorkerEnvironment): WorkerRuntime {
  const logger = createLogger({
    application: "worker",
    level: config.WORKER_LOG_LEVEL,
    environment: config.NODE_ENV,
  });
  let state: WorkerStatus["status"] = "starting";
  let healthTimer: NodeJS.Timeout | undefined;

  function status(): WorkerStatus {
    return {
      application: "worker",
      status: state,
      backgroundJobs: "not-configured",
    };
  }

  function start(): void {
    state = "running";
    logger.info(status(), "worker runtime started");
    healthTimer = setInterval(() => {
      logger.info(status(), "worker health report");
    }, config.WORKER_HEALTH_INTERVAL_MS);
  }

  async function stop(): Promise<void> {
    if (state === "stopped") return;
    state = "stopping";
    logger.info(status(), "worker shutdown initiated");
    if (healthTimer) clearInterval(healthTimer);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    state = "stopped";
    logger.info(status(), "worker shutdown complete");
  }

  return { status, start, stop };
}

export { createWorkerRuntime };
export type { WorkerRuntime, WorkerStatus };
