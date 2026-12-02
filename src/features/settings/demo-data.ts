import type {
  AgentDefaults,
  AppearanceSettings,
  GeneralSettings,
  NotificationSettings,
  WorkspaceAccessMember,
  WorkspacePreferences,
} from "./types";

export const defaultGeneralSettings: GeneralSettings = {
  workspaceName: "Agent Workforce Demo",
  description:
    "A shared workspace for coordinating customer-managed AI agents and people.",
  logoStyle: "monogram",
  timezone: "America/Los_Angeles",
  dateFormat: "MMM d, yyyy",
  language: "en",
};

export const defaultWorkspacePreferences: WorkspacePreferences = {
  defaultLandingPage: "overview",
  defaultProjectView: "overview",
  defaultTaskView: "list",
  taskSort: "updatedAt",
  timeDisplay: "12h",
  pageSize: 25,
  showStatusDescriptions: true,
};

export const defaultAgentDefaults: AgentDefaults = {
  initialStatus: "active",
  executionEnvironment: "customer-managed",
  tokenBudget: 100000,
  monitoringLevel: "standard",
  requireHumanApproval: true,
  notifyOnRegistration: true,
};

export const defaultNotificationSettings: NotificationSettings = {
  taskAssignments: { inApp: true, email: true, critical: false },
  taskCompletions: { inApp: true, email: false, critical: false },
  agentFailures: { inApp: true, email: true, critical: true },
  agentStatusChanges: { inApp: true, email: false, critical: false },
  approvalRequests: { inApp: true, email: true, critical: false },
  usageBudgetAlerts: { inApp: true, email: true, critical: true },
  integrationHealth: { inApp: true, email: false, critical: true },
  workspaceSummaries: { inApp: false, email: true, critical: false },
};

export const defaultAppearanceSettings: AppearanceSettings = {
  theme: "light",
  density: "comfortable",
  sidebarBehavior: "expanded",
  dashboardLayout: "balanced",
};

export const defaultWorkspaceAccess: WorkspaceAccessMember[] = [
  { memberId: "member-maya-chen", role: "owner" },
  { memberId: "member-sam-rivera", role: "administrator" },
  { memberId: "member-avery-patel", role: "administrator" },
  { memberId: "member-jordan-lee", role: "manager" },
  { memberId: "member-taylor-morgan", role: "member" },
  { memberId: "member-chris-park", role: "member" },
  { memberId: "member-riley-brooks", role: "guest" },
];

export const notificationCategories = [
  {
    id: "taskAssignments",
    label: "Task assignments",
    description: "When work is assigned or reassigned.",
  },
  {
    id: "taskCompletions",
    label: "Task completions",
    description: "When a task is marked complete.",
  },
  {
    id: "agentFailures",
    label: "Agent failures",
    description: "When an agent reports a failure in demo activity.",
  },
  {
    id: "agentStatusChanges",
    label: "Agent status changes",
    description: "When connectivity or availability changes.",
  },
  {
    id: "approvalRequests",
    label: "Approval requests",
    description: "When a deliverable needs human review.",
  },
  {
    id: "usageBudgetAlerts",
    label: "Usage and budget alerts",
    description: "When illustrative usage reaches a configured threshold.",
  },
  {
    id: "integrationHealth",
    label: "Integration health",
    description: "When a simulated integration needs attention.",
  },
  {
    id: "workspaceSummaries",
    label: "Workspace activity summaries",
    description: "A periodic summary of workspace activity.",
  },
] as const;

export const workspaceRoleLabels = {
  owner: "Owner",
  administrator: "Administrator",
  manager: "Manager",
  member: "Member",
  guest: "Guest",
} as const;
