import type {
  GovernanceEventCategory,
  GovernanceEventOutcome,
  PolicyCategory,
  PolicyStatus,
  PermissionCategory,
} from "./types";

const policyCategoryLabels: Record<PolicyCategory, string> = {
  "agent-onboarding": "Agent onboarding requirements",
  "human-approval": "Human approval requirements",
  "execution-oversight": "Execution oversight",
  "data-handling": "Data access and handling",
  "operational-risk": "Operational risk and escalation",
};

const policyStatusLabels: Record<PolicyStatus, string> = {
  draft: "Draft",
  active: "Active",
  archived: "Archived",
};

const permissionCategoryLabels: Record<PermissionCategory, string> = {
  organization: "Organization and workspace",
  "members-teams": "Members and teams",
  agents: "Agents",
  "projects-tasks": "Projects and tasks",
  reviews: "Reviews and approvals",
  executions: "Executions and observability",
  "usage-costs": "Usage and costs",
  "integrations-settings": "Integrations and settings",
};

const governanceEventCategoryLabels: Record<GovernanceEventCategory, string> = {
  role: "Role",
  policy: "Policy",
  member: "Member",
  agent: "Agent",
  project: "Project",
  review: "Review",
  execution: "Execution",
};

const governanceOutcomeLabels: Record<GovernanceEventOutcome, string> = {
  configured: "Configured",
  updated: "Updated",
  succeeded: "Recorded",
  blocked: "Flagged",
  archived: "Archived",
};

export {
  governanceEventCategoryLabels,
  governanceOutcomeLabels,
  permissionCategoryLabels,
  policyCategoryLabels,
  policyStatusLabels,
};
