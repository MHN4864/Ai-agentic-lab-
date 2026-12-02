import type {
  IntegrationCategory,
  IntegrationConfigField,
  IntegrationConfigurationSchema,
  IntegrationRecord,
} from "./types";

const demoConfigurationFields: IntegrationConfigField[] = [
  {
    id: "workspace-alias",
    label: "Workspace or connection label",
    type: "text",
    required: true,
    placeholder: "e.g. Northstar demo workspace",
    helpText: "A display label for this local demonstration only.",
  },
  {
    id: "mock-credential",
    label: "Mock credential placeholder",
    type: "demo-credential",
    required: true,
    placeholder: "Select DEMO-ONLY",
    helpText:
      "Select the fixed DEMO-ONLY placeholder. This control cannot accept API keys, tokens, passwords, or other secrets.",
  },
];

function configurationSchema(
  setupInstructions: string[],
): IntegrationConfigurationSchema {
  return {
    fields: demoConfigurationFields,
    setupInstructions,
  };
}

function integration(
  id: string,
  name: string,
  provider: string,
  category: IntegrationCategory,
  description: string,
  capabilities: string[],
  setupInstructions: string[],
): IntegrationRecord {
  return {
    id,
    name,
    provider,
    category,
    iconKey: category,
    description,
    capabilities,
    status: "disconnected-demo",
    health: "not-configured-demo",
    configurationSchema: configurationSchema(setupInstructions),
  };
}

export const integrationDemoData: IntegrationRecord[] = [
  integration(
    "openclaw",
    "OpenClaw",
    "OpenClaw",
    "agent-framework",
    "Agent framework catalogue entry for describing a customer-managed workforce.",
    ["Framework metadata", "Agent inventory reference", "Task assignment context"],
    ["Review customer-managed deployment details.", "Add a local display label for this demo."],
  ),
  integration(
    "hermes",
    "Hermes",
    "Nous Research",
    "agent-framework",
    "Illustrative framework entry for organizing agent metadata in a shared workspace.",
    ["Framework metadata", "Agent inventory reference", "Capability labels"],
    ["Review the framework metadata to associate.", "Use a demo-only label; no agent is contacted."],
  ),
  integration(
    "langchain",
    "LangChain",
    "LangChain",
    "agent-framework",
    "Example framework listing for teams with customer-operated LangChain agents.",
    ["Framework metadata", "Agent inventory reference", "Task context"],
    ["Select a display label for this catalogue entry.", "No SDK or runtime connection is created."],
  ),
  integration(
    "langgraph",
    "LangGraph",
    "LangChain",
    "agent-framework",
    "Example framework listing for teams with customer-operated LangGraph agents.",
    ["Framework metadata", "Agent inventory reference", "Execution reference labels"],
    ["Review the customer-managed deployment details.", "This simulated setup does not contact an agent."],
  ),
  integration(
    "discord",
    "Discord",
    "Discord",
    "communication",
    "Illustrative communication catalogue entry for workforce notification workflows.",
    ["Notification destination label", "Channel reference"],
    ["Choose a display label for this demo connection.", "No Discord workspace or channel is contacted."],
  ),
  integration(
    "slack",
    "Slack",
    "Slack",
    "communication",
    "Illustrative communication catalogue entry for team-facing operational updates.",
    ["Notification destination label", "Channel reference"],
    ["Choose a display label for this demo connection.", "No Slack workspace or channel is contacted."],
  ),
  integration(
    "microsoft-teams",
    "Microsoft Teams",
    "Microsoft",
    "communication",
    "Illustrative communication catalogue entry for team-facing operational updates.",
    ["Notification destination label", "Team reference"],
    ["Choose a display label for this demo connection.", "No Microsoft tenant or channel is contacted."],
  ),
  integration(
    "jira",
    "Jira",
    "Atlassian",
    "project-management",
    "Illustrative project-management catalogue entry; native projects and tasks remain primary.",
    ["Project reference labels", "Task reference labels"],
    ["Choose a display label for this demo connection.", "No Jira site or project is contacted."],
  ),
  integration(
    "linear",
    "Linear",
    "Linear",
    "project-management",
    "Illustrative project-management catalogue entry; Linear is not required by the platform.",
    ["Project reference labels", "Task reference labels"],
    ["Choose a display label for this demo connection.", "No Linear workspace is contacted."],
  ),
  integration(
    "github",
    "GitHub",
    "GitHub",
    "developer-tools",
    "Illustrative developer-tools catalogue entry for linking repository references.",
    ["Repository reference labels", "Change reference labels"],
    ["Choose a display label for this demo connection.", "No GitHub account or repository is contacted."],
  ),
  integration(
    "google-drive",
    "Google Drive",
    "Google",
    "data-storage",
    "Illustrative data and storage catalogue entry for documenting file references.",
    ["File reference labels", "Document metadata"],
    ["Choose a display label for this demo connection.", "No Google account or files are accessed."],
  ),
];

export { demoConfigurationFields };
