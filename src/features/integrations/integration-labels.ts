import type {
  DemoIntegrationHealth,
  DemoIntegrationStatus,
  IntegrationCategory,
} from "./types";

const integrationCategoryLabels: Record<IntegrationCategory, string> = {
  "agent-framework": "Agent frameworks",
  communication: "Communication",
  "project-management": "Project management",
  "developer-tools": "Developer tools",
  "data-storage": "Data and storage",
};

const integrationStatusLabels: Record<DemoIntegrationStatus, string> = {
  "connected-demo": "Connected · Demo",
  "disconnected-demo": "Not connected · Demo",
  "error-demo": "Needs attention · Demo",
};

const integrationHealthLabels: Record<DemoIntegrationHealth, string> = {
  "healthy-demo": "Ready · Demo",
  "attention-demo": "Simulated issue · Demo",
  "not-configured-demo": "Not configured · Demo",
};

const integrationStatusTones: Record<
  DemoIntegrationStatus,
  "operational" | "attention" | "neutral"
> = {
  "connected-demo": "operational",
  "disconnected-demo": "neutral",
  "error-demo": "attention",
};

export {
  integrationCategoryLabels,
  integrationHealthLabels,
  integrationStatusLabels,
  integrationStatusTones,
};
