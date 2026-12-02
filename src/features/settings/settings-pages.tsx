"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  ArrowUpRight,
  Building2,
  Check,
  CircleAlert,
  Grid2X2,
  LayoutDashboard,
  ListTodo,
  MonitorCog,
  Moon,
  Search,
  Sun,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import {
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProjects } from "@/features/projects/projects-context";
import { useTasks } from "@/features/tasks/tasks-context";
import {
  defaultAgentDefaults,
  defaultGeneralSettings,
  notificationCategories,
  workspaceRoleLabels,
} from "./demo-data";
import { useWorkspaceSettings } from "./settings-context";
import {
  SettingsCard,
  SettingsField,
  SettingsOverview,
  SettingsPageFrame,
  SettingsSection,
  SettingsSelect,
  SettingsSwitchRow,
} from "./settings-shell";
import type {
  AgentDefaults,
  AppearanceSettings,
  GeneralSettings,
  WorkspaceRole,
  WorkspacePreferences,
} from "./types";

const landingPageOptions = [
  { value: "overview", label: "Overview dashboard" },
  { value: "agents", label: "Agent registry" },
  { value: "monitoring", label: "Monitoring" },
  { value: "analytics", label: "Workforce analytics" },
  { value: "usage", label: "Usage & costs" },
] as const;

const pageSizes = [10, 25, 50] as const;
const pageSizeOptions = pageSizes.map((value) => ({
  value: String(value),
  label: `${value} items per page`,
}));

const agentTokenBudgets = [50000, 100000, 250000] as const;
const agentBudgetOptions = agentTokenBudgets.map((value) => ({
  value: String(value),
  label: `${value.toLocaleString()} tokens`,
}));

const memberRoleOptions = Object.entries(workspaceRoleLabels).map(
  ([value, label]) => ({ value, label }),
);

const workspaceRoleIds = Object.keys(workspaceRoleLabels);

function isWorkspaceRole(value: string): value is WorkspaceRole {
  return workspaceRoleIds.includes(value);
}

function isLandingPage(
  value: string,
): value is WorkspacePreferences["defaultLandingPage"] {
  return landingPageOptions.some((option) => option.value === value);
}

function getPageSize(value: string): WorkspacePreferences["pageSize"] | undefined {
  return pageSizes.find((size) => String(size) === value);
}

function getAgentBudget(value: string): AgentDefaults["tokenBudget"] | undefined {
  return agentTokenBudgets.find((budget) => String(budget) === value);
}

function isDensity(value: string): value is AppearanceSettings["density"] {
  return value === "comfortable" || value === "compact";
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase() ?? "")
    .join("");
}

function GeneralSettingsPage() {
  const { general, updateGeneral } = useWorkspaceSettings();
  const [draft, setDraft] = useState<GeneralSettings>(general);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(general);

  function update<K extends keyof GeneralSettings>(
    key: K,
    value: GeneralSettings[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    setFeedback("");
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const workspaceName = draft.workspaceName.trim();
    if (!workspaceName) {
      setError("Enter a workspace name before saving.");
      return;
    }

    setSaving(true);
    setError("");
    setFeedback("");
    window.setTimeout(() => {
      updateGeneral({
        ...draft,
        workspaceName,
        description: draft.description.trim(),
      });
      setSaving(false);
      setFeedback("Workspace details saved in this demo session.");
    }, 250);
  }

  return (
    <SettingsPageFrame>
      <SettingsSection
        title="General"
        description="Manage the workspace identity and regional defaults."
        actions={
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-metadata ${
              dirty
                ? "bg-warning/15 text-warning-foreground"
                : "bg-muted text-muted-foreground"
            }`}
            aria-live="polite"
          >
            {dirty && <CircleAlert className="size-3.5" aria-hidden="true" />}
            {dirty ? "Unsaved changes" : "All changes saved"}
          </span>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <SettingsCard
            title="Workspace identity"
            description="These details identify this workspace in the application preview."
          >
            <div className="grid min-w-0 gap-4 md:grid-cols-2">
              <SettingsField id="workspace-name" label="Workspace name">
                <Input
                  id="workspace-name"
                  value={draft.workspaceName}
                  onChange={(event) => update("workspaceName", event.target.value)}
                  aria-invalid={Boolean(error)}
                  maxLength={80}
                  required
                />
              </SettingsField>
              <SettingsField
                id="workspace-description"
                label="Description"
                description="Optional. A short summary for workspace members."
              >
                <textarea
                  id="workspace-description"
                  value={draft.description}
                  onChange={(event) => update("description", event.target.value)}
                  rows={3}
                  maxLength={240}
                  className="w-full min-w-0 resize-y rounded-md border border-input bg-surface px-3 py-2 text-control outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </SettingsField>
              <div className="space-y-2 md:col-span-2">
                <Label>Workspace avatar</Label>
                <div className="flex flex-col gap-3 rounded-md border border-border p-3 sm:flex-row sm:items-center">
                  <Avatar className="size-11 shrink-0 rounded-lg">
                    <AvatarFallback className="rounded-lg bg-primary/10 font-semibold text-primary">
                      {draft.logoStyle === "monogram" ? "AW" : draft.logoStyle === "orbit" ? "O" : "W"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-control font-medium">Illustrative workspace mark</p>
                    <p className="mt-0.5 text-metadata text-muted-foreground">
                      No image is uploaded. Choose a placeholder style for this demo.
                    </p>
                  </div>
                  <select
                    id="workspace-logo-style"
                    aria-label="Workspace avatar placeholder"
                    value={draft.logoStyle}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (value === "monogram" || value === "orbit" || value === "grid") {
                        update("logoStyle", value);
                      }
                    }}
                    className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control sm:w-44"
                  >
                    <option value="monogram">Monogram</option>
                    <option value="orbit">Orbit mark</option>
                    <option value="grid">Grid mark</option>
                  </select>
                </div>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard
            title="Regional defaults"
            description="Used for dates and times shown in workspace previews."
          >
            <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <SettingsSelect
                id="workspace-timezone"
                label="Timezone"
                value={draft.timezone}
                onChange={(timezone) => update("timezone", timezone)}
                options={[
                  { value: "America/Los_Angeles", label: "Pacific Time (Los Angeles)" },
                  { value: "America/New_York", label: "Eastern Time (New York)" },
                  { value: "Europe/London", label: "London" },
                  { value: "Europe/Berlin", label: "Central European Time" },
                  { value: "Asia/Tokyo", label: "Tokyo" },
                  { value: "UTC", label: "UTC" },
                ]}
              />
              <SettingsSelect
                id="workspace-date-format"
                label="Date format"
                value={draft.dateFormat}
                onChange={(dateFormat) => {
                  if (dateFormat === "MMM d, yyyy" || dateFormat === "dd/MM/yyyy" || dateFormat === "yyyy-MM-dd") {
                    update("dateFormat", dateFormat);
                  }
                }}
                options={[
                  { value: "MMM d, yyyy", label: "Jun 15, 2026" },
                  { value: "dd/MM/yyyy", label: "15/06/2026" },
                  { value: "yyyy-MM-dd", label: "2026-06-15" },
                ]}
              />
              <SettingsSelect
                id="workspace-language"
                label="Default language"
                value={draft.language}
                onChange={(language) => {
                  if (language === "en" || language === "fr" || language === "de" || language === "es") {
                    update("language", language);
                  }
                }}
                options={[
                  { value: "en", label: "English" },
                  { value: "fr", label: "French" },
                  { value: "de", label: "German" },
                  { value: "es", label: "Spanish" },
                ]}
              />
            </div>
          </SettingsCard>

          {error && (
            <Alert variant="destructive">
              <CircleAlert aria-hidden="true" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {feedback && (
            <Alert variant="success">
              <Check aria-hidden="true" />
              <AlertDescription>{feedback}</AlertDescription>
            </Alert>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setDraft(defaultGeneralSettings);
                setFeedback("Demo defaults loaded. Save to apply them.");
                setError("");
              }}
            >
              Reset to demo defaults
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={!dirty || saving}
                onClick={() => {
                  setDraft(general);
                  setFeedback("Unsaved changes discarded.");
                  setError("");
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!dirty || saving}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </div>
        </form>
      </SettingsSection>
    </SettingsPageFrame>
  );
}

function WorkspacePreferencesPage() {
  const { preferences, updatePreferences } = useWorkspaceSettings();
  const { tasks } = useTasks();
  const { projects } = useProjects();
  const landingPath = `/${preferences.defaultLandingPage}`;
  const sampleTask = tasks[0];
  const sampleProject = projects[0];

  return (
    <SettingsPageFrame>
      <SettingsSection
        title="Workspace Preferences"
        description="Choose starting views, list behavior, and display conventions for this demo workspace."
      >
        <SettingsCard title="Starting views" description="These choices set workspace defaults; they do not alter project or task records.">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <SettingsSelect
              id="default-landing-page"
              label="Default landing page"
              value={preferences.defaultLandingPage}
              onChange={(value) => {
                if (isLandingPage(value)) updatePreferences({ defaultLandingPage: value });
              }}
              options={landingPageOptions.map(({ value, label }) => ({ value, label }))}
            />
            <SettingsSelect
              id="default-project-view"
              label="Default project view"
              value={preferences.defaultProjectView}
              onChange={(value) => {
                if (value === "overview" || value === "work") {
                  updatePreferences({ defaultProjectView: value });
                }
              }}
              options={[
                { value: "overview", label: "Project overview" },
                { value: "work", label: "Project work" },
              ]}
            />
            <SettingsSelect
              id="default-task-view"
              label="Default task view"
              value={preferences.defaultTaskView}
              onChange={(value) => {
                if (value === "list" || value === "priority") {
                  updatePreferences({ defaultTaskView: value });
                }
              }}
              options={[
                { value: "list", label: "Task list" },
                { value: "priority", label: "Priority first" },
              ]}
            />
            <SettingsSelect
              id="default-task-sort"
              label="Default task sorting"
              value={preferences.taskSort}
              onChange={(value) => {
                if (value === "updatedAt" || value === "dueDate" || value === "priority") {
                  updatePreferences({ taskSort: value });
                }
              }}
              options={[
                { value: "updatedAt", label: "Recently updated" },
                { value: "dueDate", label: "Due date" },
                { value: "priority", label: "Priority" },
              ]}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-muted/60 p-3">
            <div className="flex min-w-0 items-center gap-2">
              <LayoutDashboard className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <p className="min-w-0 text-secondary">
                Landing preview: <span className="font-medium text-foreground">{landingPageOptions.find((option) => option.value === preferences.defaultLandingPage)?.label}</span>
              </p>
            </div>
            <Link href={landingPath} className={buttonVariants({ variant: "outline", size: "sm" })}>
              Open selected page
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </SettingsCard>

        <SettingsCard title="Display preferences" description="Preview these settings with the sample records below.">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <SettingsSelect
              id="time-display"
              label="Preferred time display"
              value={preferences.timeDisplay}
              onChange={(value) => {
                if (value === "12h" || value === "24h") {
                  updatePreferences({ timeDisplay: value });
                }
              }}
              options={[
                { value: "12h", label: "12-hour (3:30 PM)" },
                { value: "24h", label: "24-hour (15:30)" },
              ]}
            />
            <SettingsSelect
              id="pagination-size"
              label="Default pagination size"
              value={String(preferences.pageSize)}
              onChange={(value) => {
                const pageSize = getPageSize(value);
                if (pageSize !== undefined) updatePreferences({ pageSize });
              }}
              options={pageSizeOptions.map(({ value, label }) => ({ value, label }))}
            />
          </div>
          <div className="mt-4">
            <SettingsSwitchRow
              id="show-status-descriptions"
              label="Show status descriptions"
              description="Include short explanations alongside status labels in workspace previews."
              checked={preferences.showStatusDescriptions}
              onCheckedChange={(showStatusDescriptions) =>
                updatePreferences({ showStatusDescriptions })
              }
            />
          </div>
          <div className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-border p-3">
              <div className="flex items-center gap-2 text-secondary font-medium">
                <ListTodo className="size-4 text-muted-foreground" aria-hidden="true" />
                Task display preview
              </div>
              <p className="mt-2 break-words text-body font-medium">{sampleTask?.title ?? "No sample task available"}</p>
              <p className="mt-1 text-metadata text-muted-foreground">
                {preferences.defaultTaskView === "priority" ? "Priority-first" : "List"} · sort by {preferences.taskSort === "updatedAt" ? "recently updated" : preferences.taskSort === "dueDate" ? "due date" : "priority"} · up to {preferences.pageSize} per page
              </p>
            </div>
            <div className="rounded-md border border-border p-3">
              <div className="flex items-center gap-2 text-secondary font-medium">
                <Grid2X2 className="size-4 text-muted-foreground" aria-hidden="true" />
                Project display preview
              </div>
              <p className="mt-2 break-words text-body font-medium">{sampleProject?.name ?? "No sample project available"}</p>
              <p className="mt-1 text-metadata text-muted-foreground">
                Opens at {preferences.defaultProjectView === "work" ? "project work" : "project overview"} · sample time {preferences.timeDisplay === "12h" ? "3:30 PM" : "15:30"}
              </p>
            </div>
          </div>
        </SettingsCard>
      </SettingsSection>
    </SettingsPageFrame>
  );
}

function WorkspaceAccessPage() {
  const {
    accessMembers,
    accessRole,
    inviteMember,
    removeAccessMember,
    updateAccessRole,
  } = useWorkspaceSettings();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>("member");
  const [inviteError, setInviteError] = useState("");
  const [message, setMessage] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  const visibleMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return accessMembers.filter((member) => {
      const role = accessRole(member.id);
      return (
        (!normalizedQuery ||
          `${member.name} ${member.email}`.toLocaleLowerCase().includes(normalizedQuery)) &&
        (!roleFilter || role === roleFilter) &&
        (!statusFilter || member.status === statusFilter)
      );
    });
  }, [accessMembers, accessRole, query, roleFilter, statusFilter]);

  function submitInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = inviteMember({ name: inviteName, email: inviteEmail, role: inviteRole });
    if (!result.success) {
      setInviteError(result.message);
      setMessage("");
      return;
    }
    setInviteName("");
    setInviteEmail("");
    setInviteRole("member");
    setInviteError("");
    setInviteOpen(false);
    setMessage("Demo invitation added. No email was sent.");
  }

  return (
    <SettingsPageFrame>
      <SettingsSection
        title="Members & Access"
        description="Review workspace membership and illustrative workspace access levels."
        actions={
          <Button
            type="button"
            onClick={() => {
              setInviteOpen((open) => !open);
              setInviteError("");
            }}
          >
            <UsersRound aria-hidden="true" />
            {inviteOpen ? "Close invite form" : "Invite member"}
          </Button>
        }
      >
        <Alert variant="info">
          <AlertDescription>
            Workspace access here is a demo overview, separate from Governance
            role definitions. It does not grant, restrict, or enforce application access.
          </AlertDescription>
        </Alert>

        {inviteOpen && (
          <SettingsCard title="Invite a workspace member" description="A fictional invited directory record is created in memory only.">
            <form onSubmit={submitInvite} className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:items-end">
              <SettingsField id="invite-name" label="Name">
                <Input
                  id="invite-name"
                  value={inviteName}
                  onChange={(event) => setInviteName(event.target.value)}
                  placeholder="Alex Morgan"
                  required
                />
              </SettingsField>
              <SettingsField id="invite-email" label="Email">
                <Input
                  id="invite-email"
                  type="email"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  placeholder="alex@example.com"
                  required
                />
              </SettingsField>
              <SettingsSelect
                id="invite-role"
                label="Workspace role"
                value={inviteRole}
                onChange={(value) => {
                  if (isWorkspaceRole(value)) setInviteRole(value);
                }}
                options={memberRoleOptions}
              />
              <Button type="submit" className="w-full">Add demo invitation</Button>
            </form>
            {inviteError && (
              <p className="mt-3 text-secondary text-error" role="alert">{inviteError}</p>
            )}
          </SettingsCard>
        )}

        {message && (
          <Alert variant="success">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        <SettingsCard title="Workspace members" description={`${accessMembers.length} current demo member${accessMembers.length === 1 ? "" : "s"}`}>
          <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(12rem,1fr)_minmax(9rem,0.5fr)_minmax(9rem,0.5fr)]">
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="access-search">Search members</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="access-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Name or email"
                  className="pl-9"
                />
              </div>
            </div>
            <SettingsSelect
              id="access-role-filter"
              label="Workspace role"
              value={roleFilter}
              onChange={setRoleFilter}
              options={[
                { value: "", label: "All roles" },
                ...memberRoleOptions,
              ]}
            />
            <SettingsSelect
              id="access-status-filter"
              label="Membership status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "", label: "All statuses" },
                { value: "active", label: "Active" },
                { value: "invited", label: "Invited" },
                { value: "suspended", label: "Suspended" },
              ]}
            />
          </div>

          {visibleMembers.length ? (
            <ul className="mt-4 space-y-2">
              {visibleMembers.map((member) => (
                <li key={member.id} className="min-w-0 rounded-md border border-border p-3">
                  <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar className="size-9 shrink-0">
                        <AvatarFallback className="text-metadata">{initials(member.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-control font-semibold">{member.name}</p>
                        <p className="truncate text-secondary text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    <div className="grid min-w-0 gap-3 sm:w-[18rem] sm:grid-cols-2">
                      <SettingsSelect
                        id={`role-${member.id}`}
                        label="Workspace role"
                        value={accessRole(member.id)}
                        onChange={(value) => {
                          if (!isWorkspaceRole(value) || !updateAccessRole(member.id, value)) {
                            setMessage("That workspace role could not be updated.");
                          } else {
                            setMessage(`${member.name} workspace role updated in demo state.`);
                          }
                        }}
                        options={memberRoleOptions}
                      />
                      <div className="space-y-1.5">
                        <span className="block text-control font-medium">Membership</span>
                        <span
                          className={`inline-flex min-h-9 items-center rounded-md px-2.5 text-secondary ${
                            member.status === "active"
                              ? "bg-success/10 text-success"
                              : member.status === "invited"
                                ? "bg-warning/15 text-warning-foreground"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {member.status === "active" ? "Active" : member.status === "invited" ? "Invited" : "Suspended"}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 justify-end">
                      {removingId === member.id ? (
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <span className="max-w-44 text-right text-metadata text-muted-foreground">
                            Remove this access entry? Shared member records remain.
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              if (removeAccessMember(member.id)) {
                                setMessage(`${member.name} removed from the demo access overview.`);
                              } else {
                                setMessage("The member is no longer available in this access list.");
                              }
                              setRemovingId(null);
                            }}
                          >
                            Confirm
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setRemovingId(null);
                              setMessage("Removal cancelled. No changes were made.");
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          aria-label={`Remove ${member.name} from workspace access`}
                          onClick={() => {
                            setRemovingId(member.id);
                            setMessage("");
                          }}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-md border border-dashed border-border px-4 py-8 text-center">
              <p className="text-control font-medium">No members match these filters</p>
              <p className="mt-1 text-secondary text-muted-foreground">Try another search or clear the role and status filters.</p>
            </div>
          )}
        </SettingsCard>
      </SettingsSection>
    </SettingsPageFrame>
  );
}

function AgentDefaultsPage() {
  const { agentDefaults, updateAgentDefaults } = useWorkspaceSettings();

  function updateBudget(value: string) {
    const tokenBudget = getAgentBudget(value);
    if (tokenBudget !== undefined) updateAgentDefaults({ tokenBudget });
  }

  return (
    <SettingsPageFrame>
      <SettingsSection
        title="Agent Defaults"
        description="Illustrative starting preferences for agents added in the future."
      >
        <Alert variant="info">
          <AlertDescription>
            These values apply to future agent registrations in this demo only.
            Editing them does not change existing agents or start agent activity.
          </AlertDescription>
        </Alert>
        <SettingsCard title="Registration defaults" description="Agent framework and runtime remain customer-selected and are not restricted here.">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <SettingsSelect
              id="agent-initial-status"
              label="Default agent status"
              value={agentDefaults.initialStatus}
              onChange={(value) => {
                if (value === "active" || value === "paused") {
                  updateAgentDefaults({ initialStatus: value });
                }
              }}
              options={[
                { value: "active", label: "Active (demo status)" },
                { value: "paused", label: "Paused (demo status)" },
              ]}
            />
            <SettingsSelect
              id="agent-execution-environment"
              label="Execution environment preference"
              value={agentDefaults.executionEnvironment}
              onChange={(value) => {
                if (value === "customer-managed" || value === "unspecified") {
                  updateAgentDefaults({ executionEnvironment: value });
                }
              }}
              options={[
                { value: "customer-managed", label: "Customer-managed infrastructure" },
                { value: "unspecified", label: "Not specified" },
              ]}
            />
            <SettingsSelect
              id="agent-token-budget"
              label="Default token budget"
              value={String(agentDefaults.tokenBudget)}
              onChange={updateBudget}
              options={agentBudgetOptions.map(({ value, label }) => ({ value, label }))}
              description="An illustrative preference, not an execution limit."
            />
            <SettingsSelect
              id="agent-monitoring-level"
              label="Default monitoring level"
              value={agentDefaults.monitoringLevel}
              onChange={(value) => {
                if (value === "minimal" || value === "standard" || value === "enhanced") {
                  updateAgentDefaults({ monitoringLevel: value });
                }
              }}
              options={[
                { value: "minimal", label: "Minimal" },
                { value: "standard", label: "Standard" },
                { value: "enhanced", label: "Enhanced" },
              ]}
            />
          </div>
          <div className="mt-4 space-y-2">
            <SettingsSwitchRow
              id="agent-human-approval"
              label="Require human approval for sensitive actions"
              description="A future-registration preference only; no action is evaluated or blocked."
              checked={agentDefaults.requireHumanApproval}
              onCheckedChange={(requireHumanApproval) =>
                updateAgentDefaults({ requireHumanApproval })
              }
            />
            <SettingsSwitchRow
              id="agent-registration-notifications"
              label="Notify workspace about new registrations"
              description="Controls a preview preference only. No notification is sent."
              checked={agentDefaults.notifyOnRegistration}
              onCheckedChange={(notifyOnRegistration) =>
                updateAgentDefaults({ notifyOnRegistration })
              }
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => updateAgentDefaults(defaultAgentDefaults)}
          >
            Reset agent defaults
          </Button>
        </SettingsCard>
      </SettingsSection>
    </SettingsPageFrame>
  );
}

function NotificationsSettingsPage() {
  const {
    notifications,
    resetNotifications,
    updateNotification,
  } = useWorkspaceSettings();
  const enabledChannels = useMemo(() => {
    const counts = { inApp: 0, email: 0, critical: 0 };
    for (const preference of Object.values(notifications)) {
      if (preference.inApp) counts.inApp += 1;
      if (preference.email) counts.email += 1;
      if (preference.critical) counts.critical += 1;
    }
    return counts;
  }, [notifications]);
  const firstPreview = notificationCategories.find(
    ({ id }) =>
      notifications[id].inApp ||
      notifications[id].email ||
      notifications[id].critical,
  );

  return (
    <SettingsPageFrame>
      <SettingsSection
        title="Notifications"
        description="Choose which kinds of workspace events appear in each demo notification channel."
        actions={
          <Button type="button" variant="outline" onClick={resetNotifications}>
            Reset to defaults
          </Button>
        }
      >
        <Alert variant="info">
          <AlertDescription>
            Notification preferences are illustrative. No email, push, or
            critical alert is sent by this application.
          </AlertDescription>
        </Alert>
        <div className="grid min-w-0 gap-3 xl:grid-cols-2">
          {notificationCategories.map(({ id, label, description }) => (
            <SettingsCard key={id} title={label} description={description}>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["inApp", "In-app"],
                    ["email", "Email"],
                    ["critical", "Critical"],
                  ] as const
                ).map(([channel, channelLabel]) => (
                  <label
                    key={`${id}-${channel}`}
                    className="flex min-w-0 flex-col items-center gap-2 rounded-md bg-muted/50 px-1.5 py-2 text-center"
                  >
                    <input
                      type="checkbox"
                      aria-label={`${label}: ${channelLabel}`}
                      checked={notifications[id][channel]}
                      onChange={(event) =>
                        updateNotification(id, channel, event.target.checked)
                      }
                      className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    />
                    <span className="text-metadata text-muted-foreground">{channelLabel}</span>
                  </label>
                ))}
              </div>
            </SettingsCard>
          ))}
        </div>
        <SettingsCard title="Notification preview" description="This sample reflects your channel choices; it is not delivered.">
          {firstPreview ? (
            <div className="flex min-w-0 items-start gap-3 rounded-md border border-border p-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-info/10 text-info">
                <CircleAlert className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-control font-semibold">{firstPreview.label}</p>
                <p className="mt-1 text-secondary text-muted-foreground">{firstPreview.description}</p>
                <p className="mt-2 break-words text-metadata text-muted-foreground">
                  Enabled channels: {(
                    [
                      ["inApp", "In-app"],
                      ["email", "Email"],
                      ["critical", "Critical alerts"],
                    ] as const
                  )
                    .filter(([channel]) => notifications[firstPreview.id][channel])
                    .map(([, label]) => label)
                    .join(", ") || "None"}
                </p>
              </div>
              <span className="ml-auto shrink-0 rounded-full bg-muted px-2 py-1 text-metadata text-muted-foreground">
                Preview
              </span>
            </div>
          ) : (
            <p className="rounded-md border border-dashed border-border p-4 text-center text-secondary text-muted-foreground">
              All notification channels are disabled. The preview is empty.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2 text-metadata text-muted-foreground">
            <span>{enabledChannels.inApp} in-app event types</span>
            <span aria-hidden="true">·</span>
            <span>{enabledChannels.email} email event types</span>
            <span aria-hidden="true">·</span>
            <span>{enabledChannels.critical} critical alert types</span>
          </div>
        </SettingsCard>
      </SettingsSection>
    </SettingsPageFrame>
  );
}

function AppearanceSettingsPage() {
  const { appearance, updateAppearance } = useWorkspaceSettings();
  const appearanceOptions = [
    { value: "light", label: "Light", icon: Sun, description: "Bright workspace surfaces." },
    { value: "dark", label: "Dark", icon: Moon, description: "Low-light workspace surfaces." },
    { value: "system", label: "System", icon: MonitorCog, description: "Follow your device preference." },
  ] as const;

  return (
    <SettingsPageFrame>
      <SettingsSection
        title="Appearance"
        description="Adjust the workspace theme, information density, and navigation layout."
      >
        <SettingsCard title="Theme" description="The selected theme is applied to the workspace immediately.">
          <div className="grid min-w-0 gap-3 sm:grid-cols-3">
            {appearanceOptions.map(({ value, label, icon: Icon, description }) => (
              <button
                key={value}
                type="button"
                aria-pressed={appearance.theme === value}
                onClick={() => updateAppearance({ theme: value })}
                className={`min-w-0 rounded-lg border p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 ${
                  appearance.theme === value
                    ? "border-primary bg-primary/5"
                    : "border-border bg-surface hover:bg-muted/50"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-control font-semibold">
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </span>
                  {appearance.theme === value && <Check className="size-4 text-primary" aria-label="Selected" />}
                </span>
                <span className="mt-2 block text-secondary text-muted-foreground">{description}</span>
              </button>
            ))}
          </div>
        </SettingsCard>

        <SettingsCard title="Layout and density" description="Density and sidebar behavior are reflected in the current workspace shell.">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <SettingsSelect
              id="appearance-density"
              label="Information density"
              value={appearance.density}
              onChange={(value) => {
                if (isDensity(value)) updateAppearance({ density: value });
              }}
              options={[
                { value: "comfortable", label: "Comfortable" },
                { value: "compact", label: "Compact" },
              ]}
            />
            <SettingsSelect
              id="appearance-sidebar"
              label="Sidebar behavior"
              value={appearance.sidebarBehavior}
              onChange={(value) => {
                if (value === "expanded" || value === "compact") {
                  updateAppearance({ sidebarBehavior: value });
                }
              }}
              options={[
                { value: "expanded", label: "Expanded" },
                { value: "compact", label: "Compact" },
              ]}
            />
            <SettingsSelect
              id="appearance-dashboard-layout"
              label="Dashboard layout"
              value={appearance.dashboardLayout}
              onChange={(value) => {
                if (value === "balanced" || value === "focus") {
                  updateAppearance({ dashboardLayout: value });
                }
              }}
              options={[
                { value: "balanced", label: "Balanced" },
                { value: "focus", label: "Focus" },
              ]}
            />
          </div>
          <div
            className={`mt-4 grid min-w-0 gap-3 rounded-lg border border-border bg-background p-3 ${
              appearance.dashboardLayout === "focus" ? "sm:grid-cols-1" : "sm:grid-cols-2"
            }`}
            aria-label="Dashboard layout preview"
          >
            <div className="flex min-w-0 items-center gap-3 rounded-md border border-border bg-surface p-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <LayoutDashboard className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-control font-medium">Workforce snapshot</span>
                <span className="block text-metadata text-muted-foreground">Layout preview · {appearance.dashboardLayout}</span>
              </span>
            </div>
            {appearance.dashboardLayout === "balanced" && (
              <div className="flex min-w-0 items-center gap-3 rounded-md border border-border bg-surface p-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <Building2 className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-control font-medium">Recent workspace activity</span>
                  <span className="block text-metadata text-muted-foreground">Preview content density</span>
                </span>
              </div>
            )}
          </div>
        </SettingsCard>
      </SettingsSection>
    </SettingsPageFrame>
  );
}

function DemoDangerAction({
  action,
  onResult,
}: {
  action: "archive" | "delete";
  onResult: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [phrase, setPhrase] = useState("");
  const isArchive = action === "archive";
  const title = isArchive ? "Archive workspace" : "Delete workspace";
  const requiredPhrase = isArchive ? "ARCHIVE WORKSPACE" : "DELETE WORKSPACE";

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && open) {
          setPhrase("");
          onResult("Confirmation cancelled. No workspace data was changed.");
        }
        setOpen(nextOpen);
      }}
    >
      <Dialog.Trigger
        render={
          <Button type="button" variant="destructive">
            {title}
          </Button>
        }
      />
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/30 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-border bg-surface p-5 shadow-lg outline-none">
          <Dialog.Title className="text-section-title font-semibold">{title} · demo</Dialog.Title>
          <Dialog.Description className="mt-2 text-secondary text-muted-foreground">
            {isArchive
              ? "Archiving would make the workspace unavailable in a real system. This preview will not archive or alter any workspace data."
              : "Deleting would permanently remove workspace data in a real system. This preview will not delete or alter any workspace data."}
          </Dialog.Description>
          <div className="mt-4 space-y-2">
            <Label htmlFor={`${action}-confirmation`}>
              Type <span className="font-semibold text-foreground">{requiredPhrase}</span> to confirm this demo action.
            </Label>
            <Input
              id={`${action}-confirmation`}
              value={phrase}
              onChange={(event) => setPhrase(event.target.value)}
              autoComplete="off"
              placeholder={requiredPhrase}
            />
          </div>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onResult("Confirmation cancelled. No workspace data was changed.");
                setOpen(false);
                setPhrase("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={phrase !== requiredPhrase}
              onClick={() => {
                onResult(
                  `Demo ${action} confirmation recorded. No workspace data was changed.`,
                );
                setOpen(false);
                setPhrase("");
              }}
            >
              Confirm demo {action}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DangerZonePage() {
  const [result, setResult] = useState("");

  return (
    <SettingsPageFrame>
      <SettingsSection
        title="Danger Zone"
        description="Destructive actions are shown for workflow demonstration only."
      >
        <Alert variant="warning">
          <CircleAlert aria-hidden="true" />
          <AlertDescription>
            Nothing in this page archives or deletes a real workspace. Confirming
            only displays a local demo result; no data is modified.
          </AlertDescription>
        </Alert>
        <div className="space-y-3">
          <SettingsCard
            title="Archive workspace"
            description="A real archive could restrict workspace access and hide its records. This demo leaves the workspace and all records unchanged."
            className="border-warning/40"
          >
            <DemoDangerAction action="archive" onResult={setResult} />
          </SettingsCard>
          <SettingsCard
            title="Delete workspace"
            description="A real deletion could permanently remove workspace content. No project, task, member, or agent data is deleted in this demo."
            className="border-error/40"
          >
            <DemoDangerAction action="delete" onResult={setResult} />
          </SettingsCard>
        </div>
        {result && (
          <Alert variant="success">
            <AlertDescription>{result}</AlertDescription>
          </Alert>
        )}
      </SettingsSection>
    </SettingsPageFrame>
  );
}

export {
  AgentDefaultsPage,
  AppearanceSettingsPage,
  DangerZonePage,
  GeneralSettingsPage,
  NotificationsSettingsPage,
  SettingsOverview,
  WorkspaceAccessPage,
  WorkspacePreferencesPage,
};
