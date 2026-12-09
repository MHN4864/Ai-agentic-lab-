import { randomUUID } from "node:crypto";
import { WebSocket, WebSocketServer } from "ws";
import { createLogger } from "@agent-workforce/shared";
import type { GatewayEnvironment } from "@agent-workforce/config";

type GatewayServer = {
  wss: WebSocketServer;
  connections: Map<string, WebSocket>;
  start: () => Promise<void>;
  stop: () => Promise<void>;
};

function createGatewayServer(config: GatewayEnvironment): GatewayServer {
  const logger = createLogger({
    application: "gateway",
    level: config.GATEWAY_LOG_LEVEL,
    environment: config.NODE_ENV,
  });
  const connections = new Map<string, WebSocket>();
  let started = false;

  const wss = new WebSocketServer({
    host: config.GATEWAY_HOST,
    port: config.GATEWAY_PORT,
    maxPayload: config.GATEWAY_MAX_MESSAGE_BYTES,
  });

  wss.on("connection", (socket) => {
    const connectionId = randomUUID();
    connections.set(connectionId, socket);
    logger.info({ connectionId }, "gateway connection established");

    socket.on("message", (raw, isBinary) => {
      if (isBinary) {
        socket.close(1003, "Binary messages are not accepted");
        return;
      }

      try {
        JSON.parse(raw.toString("utf8"));
      } catch {
        logger.warn({ connectionId }, "gateway received malformed JSON");
        socket.close(1007, "Malformed JSON");
      }
    });

    socket.on("close", (code, reason) => {
      connections.delete(connectionId);
      logger.info(
        {
          connectionId,
          closeCode: code,
          reason: reason.toString("utf8"),
        },
        "gateway connection closed",
      );
    });

    socket.on("error", (error) => {
      logger.warn({ connectionId, error: error.message }, "gateway connection error");
    });
  });

  wss.on("error", (error) => {
    logger.error({ error }, "gateway server error");
  });

  async function start(): Promise<void> {
    if (started) return;
    await new Promise<void>((resolve, reject) => {
      if (wss.address()) {
        started = true;
        logger.info(
          { host: config.GATEWAY_HOST, port: config.GATEWAY_PORT },
          "gateway listening",
        );
        resolve();
        return;
      }
      wss.once("listening", () => {
        started = true;
        logger.info(
          { host: config.GATEWAY_HOST, port: wss.address() },
          "gateway listening",
        );
        resolve();
      });
      wss.once("error", reject);
    });
  }

  async function stop(): Promise<void> {
    if (!started) return;
    for (const socket of connections.values()) {
      if (socket.readyState === WebSocket.OPEN) {
        socket.close(1001, "Gateway shutting down");
      }
    }
    await new Promise<void>((resolve, reject) => {
      wss.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
    started = false;
  }

  return { wss, connections, start, stop };
}

export { createGatewayServer };
export type { GatewayServer };
