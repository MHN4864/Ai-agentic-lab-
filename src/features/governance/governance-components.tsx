"use client";

import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { PolicyStatus } from "./types";

const policyStatusLabels: Record<PolicyStatus, string> = {
  draft: "Draft",
  active: "Active",
  archived: "Archived",
};

const policyStatusTone: Record<
  PolicyStatus,
  "attention" | "operational" | "neutral"
> = {
  draft: "attention",
  active: "operational",
  archived: "neutral",
};

function GovernanceNavigation({
  active,
}: {
  active: "overview" | "roles" | "permissions" | "policies" | "audit";
}) {
  const links = [
    ["overview", "/governance", "Overview"],
    ["roles", "/governance/roles", "Roles"],
    ["permissions", "/governance/permissions", "Permissions"],
    ["policies", "/governance/policies", "Policies"],
    ["audit", "/governance/audit", "Audit activity"],
  ] as const;

  return (
    <nav aria-label="Governance" className="flex flex-wrap gap-2">
      {links.map(([key, href, label]) => (
        <Link
          key={key}
          href={href}
          aria-current={active === key ? "page" : undefined}
          className={`inline-flex min-h-9 items-center rounded-md px-3 text-control font-medium ${
            active === key
              ? "bg-primary text-primary-foreground"
              : "border border-border bg-surface text-muted-foreground hover:text-foreground"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

function GovernanceDemoNotice() {
  return (
    <Alert>
      <AlertDescription>
        Illustrative demo configuration only. These roles, permissions, and
        policies do not grant, restrict, enforce, or secure real application
        access.
      </AlertDescription>
    </Alert>
  );
}

function GovernanceSummaryCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}) {
  return (
    <Card className="min-w-0 gap-0 py-0">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-body text-muted-foreground">{title}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
          </div>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <Icon className="size-4" aria-hidden={true} />
          </span>
        </div>
        <p className="mt-2 text-metadata text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function PolicyStatusBadge({ status }: { status: PolicyStatus }) {
  return (
    <StatusBadge tone={policyStatusTone[status]} category="Policy status">
      {policyStatusLabels[status]}
    </StatusBadge>
  );
}

function formatGovernanceTimestamp(value?: string) {
  if (!value) return "Not reported";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not reported";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export {
  formatGovernanceTimestamp,
  GovernanceDemoNotice,
  GovernanceNavigation,
  GovernanceSummaryCard,
  PolicyStatusBadge,
  policyStatusLabels,
};
