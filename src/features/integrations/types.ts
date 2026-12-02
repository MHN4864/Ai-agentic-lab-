export type IntegrationCategory =
  | "agent-framework"
  | "communication"
  | "project-management"
  | "developer-tools"
  | "data-storage";

export type DemoIntegrationStatus =
  | "connected-demo"
  | "disconnected-demo"
  | "error-demo";

export type DemoIntegrationHealth =
  | "healthy-demo"
  | "attention-demo"
  | "not-configured-demo";

export type IntegrationConfigFieldType = "text" | "url" | "demo-credential";

export type IntegrationConfigField = {
  id: string;
  label: string;
  type: IntegrationConfigFieldType;
  required: boolean;
  placeholder: string;
  helpText: string;
};

export type IntegrationConfigurationSchema = {
  fields: IntegrationConfigField[];
  setupInstructions: string[];
};

export type IntegrationRecord = {
  id: string;
  name: string;
  description: string;
  category: IntegrationCategory;
  provider: string;
  capabilities: string[];
  iconKey: IntegrationCategory;
  status: DemoIntegrationStatus;
  health: DemoIntegrationHealth;
  configurationSchema: IntegrationConfigurationSchema;
  lastDemoActivity?: string;
  demoConfigurationSummary?: Record<string, string>;
  demoError?: string;
};
