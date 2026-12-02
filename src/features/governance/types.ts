export type GovernanceRole = {
  id: string;
  name: string;
  description: string;
  responsibility: string;
  memberIds: string[];
  permissionIds: string[];
};

export type PermissionCategory =
  | "organization"
  | "members-teams"
  | "agents"
  | "projects-tasks"
  | "reviews"
  | "executions"
  | "usage-costs"
  | "integrations-settings";

export type PermissionDefinition = {
  id: string;
  category: PermissionCategory;
  name: string;
  description: string;
};

export type PolicyStatus = "draft" | "active" | "archived";

export type PolicyCategory =
  | "agent-onboarding"
  | "human-approval"
  | "execution-oversight"
  | "data-handling"
  | "operational-risk";

export type GovernancePolicy = {
  id: string;
  name: string;
  description: string;
  category: PolicyCategory;
  status: PolicyStatus;
  scope: string[];
  ownerMemberId?: string;
  relatedControls: string[];
  lastUpdated?: string;
};

export type PolicyFormValues = {
  name: string;
  description: string;
  category: PolicyCategory;
  status: PolicyStatus;
  scope: string[];
  ownerMemberId: string;
  relatedControls: string[];
};

export type GovernanceEventCategory =
  | "role"
  | "policy"
  | "member"
  | "agent"
  | "project"
  | "review"
  | "execution";

export type GovernanceEventOutcome =
  | "configured"
  | "updated"
  | "succeeded"
  | "blocked"
  | "archived";

export type GovernanceResourceType =
  | "role"
  | "policy"
  | "member"
  | "team"
  | "agent"
  | "project"
  | "task"
  | "review"
  | "execution";

export type GovernanceEvent = {
  id: string;
  event: string;
  actorMemberId?: string;
  actorLabel?: string;
  resource: string;
  resourceType: GovernanceResourceType;
  resourceId: string;
  occurredAt: string;
  category: GovernanceEventCategory;
  outcome: GovernanceEventOutcome;
};
