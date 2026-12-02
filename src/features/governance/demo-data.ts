import type {
  GovernanceEvent,
  GovernancePolicy,
  GovernanceRole,
  PermissionDefinition,
} from "./types";

export const permissionDemoData: PermissionDefinition[] = [
  { id: "org-view", category: "organization", name: "View workspace", description: "View organization and workspace information." },
  { id: "org-settings", category: "organization", name: "Manage settings", description: "Manage organization settings and workspace configuration." },
  { id: "members-view", category: "members-teams", name: "View people", description: "View members and teams." },
  { id: "members-manage", category: "members-teams", name: "Manage people", description: "Create, edit, and associate members and teams." },
  { id: "agents-view", category: "agents", name: "View agents", description: "View the registered agent directory and health." },
  { id: "agents-manage", category: "agents", name: "Manage onboarding", description: "Configure and review agent onboarding records." },
  { id: "work-view", category: "projects-tasks", name: "View work", description: "View projects and task assignments." },
  { id: "work-manage", category: "projects-tasks", name: "Manage work", description: "Create and update projects and tasks." },
  { id: "reviews-view", category: "reviews", name: "View reviews", description: "View deliverables and review history." },
  { id: "reviews-decide", category: "reviews", name: "Approve or reject", description: "Record human review decisions." },
  { id: "executions-view", category: "executions", name: "View observability", description: "View execution timelines and static diagnostics." },
  { id: "usage-view", category: "usage-costs", name: "View usage", description: "View illustrative usage and cost information." },
  { id: "usage-manage", category: "usage-costs", name: "Manage cost settings", description: "Configure future cost policies and allocations." },
  { id: "integrations-view", category: "integrations-settings", name: "View integrations", description: "View integration configuration records." },
  { id: "integrations-manage", category: "integrations-settings", name: "Manage integrations", description: "Configure organization integrations." },
];

const allPermissionIds = permissionDemoData.map((permission) => permission.id);
const standardReadIds = [
  "org-view",
  "members-view",
  "agents-view",
  "work-view",
  "reviews-view",
  "executions-view",
  "usage-view",
];

export const roleDemoData: GovernanceRole[] = [
  {
    id: "organization-owner",
    name: "Organization Owner",
    description: "Overall organizational accountability and final oversight.",
    responsibility: "Accountable for workspace configuration, governance ownership, and major operational decisions.",
    memberIds: ["member-maya-chen"],
    permissionIds: allPermissionIds,
  },
  {
    id: "administrator",
    name: "Administrator",
    description: "Day-to-day administration of the organization workspace.",
    responsibility: "Manage people, teams, agents, projects, integrations, and operational settings.",
    memberIds: ["member-sam-rivera", "member-avery-patel"],
    permissionIds: allPermissionIds,
  },
  {
    id: "manager",
    name: "Manager",
    description: "Coordinates work and human review across a team.",
    responsibility: "Manage assigned projects and tasks and participate in human review decisions.",
    memberIds: ["member-jordan-lee"],
    permissionIds: [
      "org-view", "members-view", "agents-view", "work-view", "work-manage",
      "reviews-view", "reviews-decide", "executions-view", "usage-view",
    ],
  },
  {
    id: "member",
    name: "Member",
    description: "Contributes to organization work and assigned tasks.",
    responsibility: "Complete assigned work, submit deliverables, and participate in applicable review workflows.",
    memberIds: ["member-taylor-morgan", "member-chris-park"],
    permissionIds: standardReadIds,
  },
  {
    id: "auditor",
    name: "Auditor",
    description: "Read-only governance and operational review role.",
    responsibility: "Inspect governance configuration and sample audit activity without making operational changes.",
    memberIds: ["member-riley-brooks"],
    permissionIds: standardReadIds,
  },
];

export const policyDemoData: GovernancePolicy[] = [
  {
    id: "POL-001",
    name: "Human approval for published deliverables",
    description: "Requires an explicit human review decision before external-facing deliverables are marked approved.",
    category: "human-approval",
    status: "active",
    scope: ["Projects", "Tasks", "Reviews"],
    ownerMemberId: "member-maya-chen",
    relatedControls: ["Separate submitter and reviewer", "Review decision recorded"],
    lastUpdated: "2026-11-19T16:20:00.000Z",
  },
  {
    id: "POL-002",
    name: "Customer-managed agent onboarding checklist",
    description: "Defines review requirements for collecting agent metadata and documenting deployment ownership.",
    category: "agent-onboarding",
    status: "active",
    scope: ["Agents"],
    ownerMemberId: "member-sam-rivera",
    relatedControls: ["Ownership declaration", "Capability metadata review"],
    lastUpdated: "2026-11-18T14:05:00.000Z",
  },
  {
    id: "POL-003",
    name: "Execution failure escalation",
    description: "Documents that repeated execution failures require human operational review.",
    category: "operational-risk",
    status: "draft",
    scope: ["Executions", "Agents"],
    ownerMemberId: "member-jordan-lee",
    relatedControls: ["Failure awareness", "Review queue escalation"],
  },
  {
    id: "POL-004",
    name: "Observed data handling",
    description: "Identifies where task and execution data should be treated as sample or restricted operational information.",
    category: "data-handling",
    status: "active",
    scope: ["Tasks", "Executions", "Usage"],
    ownerMemberId: "member-avery-patel",
    relatedControls: ["Demo data labeling", "Missing telemetry disclosure"],
    lastUpdated: "2026-11-16T11:30:00.000Z",
  },
];

export const governanceEventDemoData: GovernanceEvent[] = [
  { id: "GOV-E001", event: "Policy activated", actorMemberId: "member-maya-chen", resource: "Human approval for published deliverables", resourceType: "policy", resourceId: "POL-001", occurredAt: "2026-11-20T10:15:00.000Z", category: "policy", outcome: "configured" },
  { id: "GOV-E002", event: "Role assigned", actorMemberId: "member-sam-rivera", resource: "Avery Patel · Administrator", resourceType: "member", resourceId: "member-avery-patel", occurredAt: "2026-11-19T15:40:00.000Z", category: "role", outcome: "updated" },
  { id: "GOV-E003", event: "Review decision recorded", actorMemberId: "member-maya-chen", resource: "REV-1003", resourceType: "review", resourceId: "REV-1003", occurredAt: "2026-11-19T14:30:00.000Z", category: "review", outcome: "succeeded" },
  { id: "GOV-E004", event: "Policy draft created", actorMemberId: "member-jordan-lee", resource: "Execution failure escalation", resourceType: "policy", resourceId: "POL-003", occurredAt: "2026-11-18T13:10:00.000Z", category: "policy", outcome: "configured" },
  { id: "GOV-E005", event: "Member team association changed", actorMemberId: "member-avery-patel", resource: "Chris Park", resourceType: "member", resourceId: "member-chris-park", occurredAt: "2026-11-17T17:25:00.000Z", category: "member", outcome: "updated" },
  { id: "GOV-E006", event: "Agent governance metadata reviewed", actorMemberId: "member-sam-rivera", resource: "agent-atlas", resourceType: "agent", resourceId: "agent-atlas", occurredAt: "2026-11-16T09:45:00.000Z", category: "agent", outcome: "succeeded" },
  { id: "GOV-E007", event: "Execution failure flagged for review", actorLabel: "Demonstration monitoring", resource: "EXE-3098", resourceType: "execution", resourceId: "EXE-3098", occurredAt: "2026-11-15T18:20:00.000Z", category: "execution", outcome: "blocked" },
];
