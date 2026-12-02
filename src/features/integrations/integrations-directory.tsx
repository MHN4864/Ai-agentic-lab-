"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FilterX,
  Plug,
  Search,
  TriangleAlert,
  Unplug,
} from "lucide-react";
import { PageHeader } from "@/components/layout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useIntegrations } from "./integrations-context";
import {
  integrationCategoryLabels,
  integrationHealthLabels,
  integrationStatusLabels,
} from "./integration-labels";
import {
  formatDemoActivity,
  IntegrationIcon,
  IntegrationStatusBadge,
} from "./integration-components";
import type {
  DemoIntegrationStatus,
  IntegrationCategory,
  IntegrationRecord,
} from "./types";

const categories = Object.keys(integrationCategoryLabels) as IntegrationCategory[];
const statusOptions = Object.keys(integrationStatusLabels) as DemoIntegrationStatus[];

function IntegrationCard({ integration }: { integration: IntegrationRecord }) {
  const connected = integration.status === "connected-demo";
  const actionLabel = connected
    ? "Manage"
    : integration.status === "error-demo"
      ? "Retry"
      : "Connect";

  return (
    <Card className="min-w-0 gap-0">
      <CardHeader className="gap-3">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
            <IntegrationIcon category={integration.iconKey} />
          </span>
          <IntegrationStatusBadge status={integration.status} />
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-card-title font-semibold">{integration.name}</h2>
          <p className="text-metadata text-muted-foreground">
            {integrationCategoryLabels[integration.category]} · {integration.provider}
          </p>
        </div>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-1 flex-col gap-4">
        <p className="line-clamp-3 min-h-12 text-body text-muted-foreground">
          {integration.description}
        </p>
        <p className="break-words text-metadata text-muted-foreground">
          Health: {integrationHealthLabels[integration.health]}
        </p>
        <p className="break-words text-metadata text-muted-foreground">
          Last demo activity: {formatDemoActivity(integration.lastDemoActivity)}
        </p>
        <div className="mt-auto flex flex-wrap gap-2">
          <Link
            href={`/integrations/${integration.id}`}
            className={buttonVariants({ variant: connected ? "default" : "outline" })}
          >
            {actionLabel}
          </Link>
          <Link
            href={`/integrations/${integration.id}`}
            className="inline-flex min-h-9 items-center rounded-md px-3 text-control font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Details
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function IntegrationGroup({
  title,
  description,
  integrations,
}: {
  title: string;
  description: string;
  integrations: IntegrationRecord[];
}) {
  if (!integrations.length) return null;
  return (
    <section aria-label={title} className="space-y-3">
      <div>
        <h2 className="text-section-title font-semibold">{title}</h2>
        <p className="text-metadata text-muted-foreground">{description}</p>
      </div>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {integrations.map((integration) => (
          <IntegrationCard key={integration.id} integration={integration} />
        ))}
      </div>
    </section>
  );
}

function IntegrationsDirectory() {
  const { integrations } = useIntegrations();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(
    () =>
      integrations.filter((integration) => {
        const matchesName = integration.name
          .toLocaleLowerCase()
          .includes(query.trim().toLocaleLowerCase());
        return (
          matchesName &&
          (category === "all" || integration.category === category) &&
          (status === "all" || integration.status === status)
        );
      }),
    [category, integrations, query, status],
  );
  const connectedCount = integrations.filter(
    (integration) => integration.status === "connected-demo",
  ).length;
  const issueCount = integrations.filter(
    (integration) => integration.status === "error-demo",
  ).length;
  const availableCount = integrations.filter(
    (integration) => integration.status === "disconnected-demo",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrations"
        description="Explore illustrative catalogue entries and manage local demo connection states."
      />
      <Alert variant="info">
        <AlertDescription>
          Catalogue entries are examples, not compatibility guarantees. Setup
          and connection actions are simulated locally; no external service is
          contacted. Never enter real credentials or secrets.
        </AlertDescription>
      </Alert>

      <section
        aria-label="Integration summary"
        className="grid gap-3 sm:grid-cols-3"
      >
        <SummaryCard
          title="Connected in this demo"
          value={connectedCount}
          description="Simulated connections only"
          icon={CheckCircle2}
        />
        <SummaryCard
          title="Available to connect"
          value={availableCount}
          description="Not connected to an external service"
          icon={Unplug}
        />
        <SummaryCard
          title="Needs attention"
          value={issueCount}
          description="Simulated errors only"
          icon={TriangleAlert}
        />
      </section>

      <Card>
        <CardHeader>
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(11rem,0.65fr)_minmax(12rem,0.8fr)]">
            <div className="space-y-1.5">
              <Label htmlFor="integration-search">Search integrations</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="integration-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="pl-9"
                  placeholder="Integration name"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="integration-category">Category</Label>
              <select
                id="integration-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control"
              >
                <option value="all">All categories</option>
                {categories.map((value) => (
                  <option key={value} value={value}>
                    {integrationCategoryLabels[value]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="integration-status">Connection status</Label>
              <select
                id="integration-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control"
              >
                <option value="all">All demo statuses</option>
                {statusOptions.map((value) => (
                  <option key={value} value={value}>
                    {integrationStatusLabels[value]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-7">
          {filtered.length ? (
            status === "all" ? (
              <>
                <IntegrationGroup
                  title="Connected integrations · Demo"
                  description="These entries have a simulated local connection state only."
                  integrations={filtered.filter((item) => item.status === "connected-demo")}
                />
                <IntegrationGroup
                  title="Needs attention · Demo"
                  description="A simulated setup error is recorded; no external request was made."
                  integrations={filtered.filter((item) => item.status === "error-demo")}
                />
                <IntegrationGroup
                  title="Catalogue · Not connected"
                  description="Select an entry to review requirements and optionally simulate setup."
                  integrations={filtered.filter((item) => item.status === "disconnected-demo")}
                />
              </>
            ) : (
              <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((integration) => (
                  <IntegrationCard key={integration.id} integration={integration} />
                ))}
              </div>
            )
          ) : (
            <EmptyState
              title={integrations.length ? "No integrations match" : "Catalogue unavailable"}
              description={
                integrations.length
                  ? "Try another name or filter combination."
                  : "Integration catalogue records are not available."
              }
              icon={integrations.length ? FilterX : Plug}
              action={
                integrations.length ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery("");
                      setCategory("all");
                      setStatus("all");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : null
              }
            />
          )}
        </CardContent>
      </Card>
      <p className="text-metadata text-muted-foreground">
        {integrations.length} illustrative catalogue entries · demo state resets
        when the workspace session is reloaded.
      </p>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: typeof CheckCircle2;
}) {
  return (
    <Card className="gap-0 py-0">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-body text-muted-foreground">{title}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
          </div>
          <span className="flex size-9 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <Icon className="size-4" aria-hidden={true} />
          </span>
        </div>
        <p className="mt-2 text-metadata text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

export { IntegrationsDirectory };
