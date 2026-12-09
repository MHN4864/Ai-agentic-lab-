import { z } from "zod";

export const CONNECTOR_PROTOCOL_VERSION = 1 as const;
export const SUPPORTED_CONNECTOR_PROTOCOL_VERSIONS = [CONNECTOR_PROTOCOL_VERSION] as const;
export const CONNECTOR_PROTOCOL_BATCH_LIMIT = 100 as const;
export const protocolVersionSchema = z.literal(CONNECTOR_PROTOCOL_VERSION);

export type ConnectorProtocolVersion = typeof CONNECTOR_PROTOCOL_VERSION;
