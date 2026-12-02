export type WorkspaceTheme = "light" | "dark" | "system";
export type WorkspaceDensity = "comfortable" | "compact";
export type WorkspaceRole = "owner" | "administrator" | "manager" | "member" | "guest";
export type NotificationChannel = "inApp" | "email" | "critical";

export type GeneralSettings = {
  workspaceName: string;
  description: string;
  logoStyle: "monogram" | "orbit" | "grid";
  timezone: string;
  dateFormat: "MMM d, yyyy" | "dd/MM/yyyy" | "yyyy-MM-dd";
  language: "en" | "fr" | "de" | "es";
};

export type WorkspacePreferences = {
  defaultLandingPage: "overview" | "agents" | "monitoring" | "analytics" | "usage";
  defaultProjectView: "overview" | "work";
  defaultTaskView: "list" | "priority";
  taskSort: "updatedAt" | "dueDate" | "priority";
  timeDisplay: "12h" | "24h";
  pageSize: 10 | 25 | 50;
  showStatusDescriptions: boolean;
};

export type AgentDefaults = {
  initialStatus: "active" | "paused";
  executionEnvironment: "customer-managed" | "unspecified";
  tokenBudget: 50000 | 100000 | 250000;
  monitoringLevel: "standard" | "enhanced" | "minimal";
  requireHumanApproval: boolean;
  notifyOnRegistration: boolean;
};

export type NotificationPreference = Record<NotificationChannel, boolean>;

export type NotificationSettings = Record<
  | "taskAssignments"
  | "taskCompletions"
  | "agentFailures"
  | "agentStatusChanges"
  | "approvalRequests"
  | "usageBudgetAlerts"
  | "integrationHealth"
  | "workspaceSummaries",
  NotificationPreference
>;

export type AppearanceSettings = {
  theme: WorkspaceTheme;
  density: WorkspaceDensity;
  sidebarBehavior: "expanded" | "compact";
  dashboardLayout: "balanced" | "focus";
};

export type WorkspaceAccessMember = {
  memberId: string;
  role: WorkspaceRole;
};

export type InviteMemberValues = {
  name: string;
  email: string;
  role: WorkspaceRole;
};

export type InviteMemberResult =
  | { success: true; memberId: string }
  | { success: false; message: string };
