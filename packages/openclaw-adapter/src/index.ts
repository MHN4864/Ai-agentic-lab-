export interface OpenClawAdapterBoundary {
  readonly package: "@agent-workforce/openclaw-adapter";
  readonly status: "placeholder";
  readonly responsibilities: readonly [
    "OpenClaw native gateway connectivity",
    "OpenClaw authentication and device identity",
    "OpenClaw capability detection",
    "OpenClaw RPC and event normalization",
    "Mapping external identifiers into framework-independent references",
  ];
}

export const OPENCLAW_ADAPTER_BOUNDARY: OpenClawAdapterBoundary = {
  package: "@agent-workforce/openclaw-adapter",
  status: "placeholder",
  responsibilities: [
    "OpenClaw native gateway connectivity",
    "OpenClaw authentication and device identity",
    "OpenClaw capability detection",
    "OpenClaw RPC and event normalization",
    "Mapping external identifiers into framework-independent references",
  ],
};
