"use client";

import Link from "next/link";
import { CircleAlert, ShieldCheck, UsersRound } from "lucide-react";
import { PageHeader } from "@/components/layout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { agentDemoData } from "@/features/agents/demo-data";
import { useWorkforceDirectory } from "@/features/members/workforce-directory-context";
import { useReviews } from "@/features/reviews/reviews-context";
import {
  formatGovernanceTimestamp,
  GovernanceDemoNotice,
  GovernanceNavigation,
  GovernanceSummaryCard,
  PolicyStatusBadge,
} from "./governance-components";
import { useGovernance } from "./governance-context";
import { policyCategoryLabels } from "./governance-labels";

function GovernanceDashboard() {
  const { roles, policies, events } = useGovernance();
  const { members } = useWorkforceDirectory();
  const { reviews } = useReviews();
  const activePolicies = policies.filter((policy) => policy.status === "active");
  const agentsCovered =
    activePolicies.some((policy) => policy.scope.includes("Agents"))
      ? agentDemoData.length
      : 0;
  const pendingReviews = reviews.filter(
    (review) =>
      review.status === "awaiting-review" || review.status === "in-review",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Governance"
        description="Illustrative role, policy, permission, and activity visibility for this workforce."
      />
      <GovernanceNavigation active="overview" />
      <GovernanceDemoNotice />
      <section
        aria-label="Governance summary"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <GovernanceSummaryCard
          title="Defined roles"
          value={roles.length}
          description="Illustrative organizational roles"
          icon={UsersRound}
        />
        <GovernanceSummaryCard
          title="Active policies"
          value={activePolicies.length}
          description="Configured, not technically enforced"
          icon={ShieldCheck}
        />
        <GovernanceSummaryCard
          title="Agents in active policy scope"
          value={agentsCovered}
          description="Coverage derived from the sample policy scopes"
          icon={ShieldCheck}
        />
        <GovernanceSummaryCard
          title="Pending review items"
          value={pendingReviews}
          description="Derived from the existing human review queue"
          icon={CircleAlert}
        />
      </section>

      <div className="grid min-w-0 gap-6 xl:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-card-title font-semibold">Roles and responsibility</h2>
                <p className="text-metadata text-muted-foreground">
                  Role assignments are distinct from job titles and teams.
                </p>
              </div>
              <Link href="/governance/roles" className="text-control font-medium text-primary hover:underline">
                View roles
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {roles.map((role) => (
              <Link
                key={role.id}
                href={`/governance/roles/${role.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3 hover:bg-muted/40"
              >
                <div className="min-w-0">
                  <p className="font-medium">{role.name}</p>
                  <p className="text-metadata text-muted-foreground">
                    {role.memberIds.length} assigned member{role.memberIds.length === 1 ? "" : "s"}
                  </p>
                </div>
                <span className="text-metadata text-muted-foreground">
                  {role.permissionIds.length} demo capabilities
                </span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-card-title font-semibold">Policy and control summary</h2>
                <p className="text-metadata text-muted-foreground">
                  Configured records only. No automated policy evaluation.
                </p>
              </div>
              <Link href="/governance/policies" className="text-control font-medium text-primary hover:underline">
                View policies
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {policies.length ? (
              policies.slice(0, 5).map((policy) => (
                <Link
                  key={policy.id}
                  href={`/governance/policies/${policy.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3 hover:bg-muted/40"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{policy.name}</p>
                    <p className="text-metadata text-muted-foreground">
                      {policyCategoryLabels[policy.category]}
                    </p>
                  </div>
                  <PolicyStatusBadge status={policy.status} />
                </Link>
              ))
            ) : (
              <EmptyState
                title="No policies configured"
                description="Create an illustrative policy record to populate this overview."
                icon={ShieldCheck}
              />
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="min-w-0">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-card-title font-semibold">Recent governance activity</h2>
              <p className="text-metadata text-muted-foreground">
                Sample events; not a complete or tamper-resistant security audit log.
              </p>
            </div>
            <Link href="/governance/audit" className="text-control font-medium text-primary hover:underline">
              View activity
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {events.length ? (
            events.slice(0, 5).map((event) => {
              const actor = event.actorMemberId
                ? members.find((member) => member.id === event.actorMemberId)?.name
                : event.actorLabel;
              return (
                <div
                  key={event.id}
                  className="flex flex-col gap-2 rounded-md border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{event.event}</p>
                    <p className="break-words text-metadata text-muted-foreground">
                      {event.resource} · {actor ?? "Actor unavailable"}
                    </p>
                  </div>
                  <time
                    className="shrink-0 text-metadata text-muted-foreground"
                    dateTime={event.occurredAt}
                  >
                    {formatGovernanceTimestamp(event.occurredAt)}
                  </time>
                </div>
              );
            })
          ) : (
            <EmptyState
              title="No governance activity"
              description="No illustrative governance events are available."
              icon={CircleAlert}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export { GovernanceDashboard };
