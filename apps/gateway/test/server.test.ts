import assert from "node:assert/strict";
import test from "node:test";
import WebSocket from "ws";
import { createGatewayServer } from "../src/server.ts";
import { loadGatewayConfig, ConfigurationError } from "../src/config.ts";

function gatewayConfig(maxPayload = 1024) {
  return {
    NODE_ENV: "test" as const,
    GATEWAY_HOST: "127.0.0.1",
    GATEWAY_PORT: 0,
    GATEWAY_MAX_MESSAGE_BYTES: maxPayload,
    GATEWAY_LOG_LEVEL: "silent" as const,
  };
}

test("gateway accepts a WebSocket connection and closes gracefully", async () => {
  const gateway = createGatewayServer(gatewayConfig());
  await gateway.start();
  const address = gateway.wss.address();
  assert.ok(address && typeof address !== "string");

  const client = new WebSocket(`ws://127.0.0.1:${address.port}`);
  await new Promise<void>((resolve, reject) => {
    client.once("open", resolve);
    client.once("error", reject);
  });

  assert.equal(gateway.connections.size, 1);
  await gateway.stop();
  await new Promise<void>((resolve) => client.once("close", () => resolve()));
});

test("gateway closes a malformed JSON message safely", async () => {
  const gateway = createGatewayServer(gatewayConfig());
  await gateway.start();
  const address = gateway.wss.address();
  assert.ok(address && typeof address !== "string");

  const client = new WebSocket(`ws://127.0.0.1:${address.port}`);
  await new Promise<void>((resolve, reject) => {
    client.once("open", resolve);
    client.once("error", reject);
  });

  const close = new Promise<{ code: number; reason: string }>((resolve) => {
    client.once("close", (code, reason) => {
      resolve({ code, reason: reason.toString("utf8") });
    });
  });
  client.send("{bad");

  assert.deepEqual(await close, { code: 1007, reason: "Malformed JSON" });
  await gateway.stop();
});

test("gateway enforces the configurable message-size limit", async () => {
  const gateway = createGatewayServer(gatewayConfig(128));
  await gateway.start();
  const address = gateway.wss.address();
  assert.ok(address && typeof address !== "string");

  const client = new WebSocket(`ws://127.0.0.1:${address.port}`);
  await new Promise<void>((resolve, reject) => {
    client.once("open", resolve);
    client.once("error", reject);
  });

  const close = new Promise<number>((resolve) => {
    client.once("close", (code) => resolve(code));
  });
  client.send("x".repeat(1024));

  assert.equal(await close, 1009);
  await gateway.stop();
});

test("invalid gateway configuration is rejected", () => {
  assert.throws(
    () =>
      loadGatewayConfig({
        NODE_ENV: "development",
        GATEWAY_PORT: "not-a-port",
        GATEWAY_MAX_MESSAGE_BYTES: "10",
      }),
    ConfigurationError,
  );
});
