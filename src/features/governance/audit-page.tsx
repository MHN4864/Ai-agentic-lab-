"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FilterX, Search } from "lucide-react";
import { PageHeader } from "@/components/layout";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useWorkforceDirectory } from "@/features/members/workforce-directory-context";
import { useProjects } from "@/features/projects/projects-context";
import { useReviews } from "@/features/reviews/reviews-context";
import { useTasks } from "@/features/tasks/tasks-context";
import { agentDemoData } from "@/features/agents/demo-data";
import { executionDemoData } from "@/features/executions/demo-data";
import {
  GovernanceDemoNotice,
  GovernanceNavigation,
} from "./governance-components";
import { useGovernance } from "./governance-context";
import {
  governanceEventCategoryLabels,
  governanceOutcomeLabels,
} from "./governance-labels";
import type { GovernanceEvent, GovernanceResourceType } from "./types";

const resourceTypeLabels: Record<GovernanceResourceType, string> = {
  role: "Role",
  policy: "Policy",
  member: "Member",
  team: "Team",
  agent: "Agent",
  project: "Project",
  task: "Task",
  review: "Review",
  execution: "Execution",
};

function AuditResourceLink({ event }: { event: GovernanceEvent }) {
  const { roles, policies } = useGovernance();
  const { members, teams } = useWorkforceDirectory();
  const { projects } = useProjects();
  const { tasks } = useTasks();
  const { reviews } = useReviews();

  const href = useMemo(() => {
    const id = event.resourceId;
    switch (event.resourceType) {
      case "role":
        return roles.some((role) => role.id === id) ? `/governance/roles/${id}` : undefined;
      case "policy":
        return policies.some((policy) => policy.id === id) ? `/governance/policies/${id}` : undefined;
      case "member":
        return members.some((member) => member.id === id) ? `/members/${id}` : undefined;
      case "team":
        return teams.some((team) => team.id === id) ? `/teams/${id}` : undefined;
      case "agent":
        return agentDemoData.some((agent) => agent.id === id) ? `/agents/${id}` : undefined;
      case "project":
        return projects.some((project) => project.id === id) ? `/projects/${id}` : undefined;
      case "task":
        return tasks.some((task) => task.id === id) ? `/tasks/${id}` : undefined;
      case "review":
        return reviews.some((review) => review.id === id) ? `/reviews/${id}` : undefined;
      case "execution":
        return executionDemoData.some((execution) => execution.id === id)
          ? `/executions/${id}`
          : undefined;
    }
  }, [event, members, policies, projects, reviews, roles, tasks, teams]);

  return href ? (
    <Link href={href} className="font-medium text-primary hover:underline">
      {event.resource}
    </Link>
  ) : (
    <span className="font-medium">{event.resource} <span className="font-normal text-muted-foreground">(record unavailable)</span></span>
  );
}

function GovernanceAuditPage() {
  const { events } = useGovernance();
  const { members } = useWorkforceDirectory();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [actor, setActor] = useState("all");
  const [resource, setResource] = useState("all");

  const filteredEvents = events.filter((event) => {
    const actorName = event.actorMemberId
      ? members.find((member) => member.id === event.actorMemberId)?.name
      : event.actorLabel;
    const matchesText = `${event.event} ${event.resource} ${event.resourceId} ${actorName ?? ""}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase());
    return (
      matchesText &&
      (category === "all" || event.category === category) &&
      (actor === "all" ||
        (event.actorMemberId ? event.actorMemberId === actor : `label:${event.actorLabel}` === actor)) &&
      (resource === "all" || event.resourceType === resource)
    );
  });
  const actorOptions = Array.from(
    new Map(
      events.map((event) => {
        const key = event.actorMemberId ?? `label:${event.actorLabel ?? "unavailable"}`;
        const name = event.actorMemberId
          ? members.find((member) => member.id === event.actorMemberId)?.name ?? "Member unavailable"
          : event.actorLabel ?? "Actor unavailable";
        return [key, name] as const;
      }),
    ),
  );
  const resourceOptions = Array.from(new Set(events.map((event) => event.resourceType)));
  const eventCategories = Object.keys(governanceEventCategoryLabels);
  const formatEventDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Timestamp unavailable";
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Governance activity"
        description="Illustrative sample events for review; this is not a complete or tamper-resistant security audit log."
      />
      <GovernanceNavigation active="audit" />
      <GovernanceDemoNotice />
      <Card>
        <CardHeader>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_12rem_16rem_12rem]">
            <div className="space-y-1.5">
              <Label htmlFor="audit-search">Search activity</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="audit-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="pl-9"
                  placeholder="Event, actor, or resource"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="audit-category">Category</Label>
              <select id="audit-category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control">
                <option value="all">All categories</option>
                {eventCategories.map((value) => <option key={value} value={value}>{governanceEventCategoryLabels[value as keyof typeof governanceEventCategoryLabels]}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="audit-actor">Actor</Label>
              <select id="audit-actor" value={actor} onChange={(event) => setActor(event.target.value)} className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control">
                <option value="all">All actors</option>
                {actorOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="audit-resource">Resource type</Label>
              <select id="audit-resource" value={resource} onChange={(event) => setResource(event.target.value)} className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control">
                <option value="all">All resources</option>
                {resourceOptions.map((value) => <option key={value} value={value}>{resourceTypeLabels[value]}</option>)}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredEvents.length ? (
            <div className="space-y-2">
              {filteredEvents.map((event) => {
                const actorName = event.actorMemberId
                  ? members.find((member) => member.id === event.actorMemberId)
                  : undefined;
                const actorLabel = actorName?.name ?? event.actorLabel ?? "Actor unavailable";
                return (
                  <article key={event.id} className="grid min-w-0 gap-3 rounded-md border border-border p-3 md:grid-cols-[minmax(0,1fr)_minmax(10rem,0.6fr)_minmax(10rem,0.6fr)] md:items-center">
                    <div className="min-w-0">
                      <p className="break-words font-medium">{event.event}</p>
                      <p className="mt-1 text-metadata text-muted-foreground">
                        {governanceEventCategoryLabels[event.category]} · {governanceOutcomeLabels[event.outcome]}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-metadata text-muted-foreground">Resource · {resourceTypeLabels[event.resourceType]}</p>
                      <p className="mt-1 break-words text-control"><AuditResourceLink event={event} /></p>
                    </div>
                    <div className="min-w-0 md:text-right">
                      <p className="text-metadata text-muted-foreground">Actor</p>
                      {actorName ? (
                        <Link href={`/members/${actorName.id}`} className="mt-1 inline-block break-words text-control text-primary hover:underline">{actorLabel}</Link>
                      ) : (
                        <p className="mt-1 break-words text-control">{actorLabel}</p>
                      )}
                      <time className="mt-1 block text-metadata text-muted-foreground" dateTime={event.occurredAt}>
                        {formatEventDate(event.occurredAt)}
                      </time>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title={events.length ? "No events match" : "No sample events"}
              description={events.length ? "Try a different search or filter combination." : "No illustrative governance activity is available."}
              icon={FilterX}
              action={
                events.length ? (
                  <Button variant="outline" onClick={() => {
                    setQuery("");
                    setCategory("all");
                    setActor("all");
                    setResource("all");
                  }}>
                    Clear filters
                  </Button>
                ) : (
                  <Link href="/governance" className={buttonVariants({ variant: "outline" })}>Governance overview</Link>
                )
              }
            />
          )}
        </CardContent>
      </Card>
      <p className="text-metadata text-muted-foreground">
        Showing {filteredEvents.length} of {events.length} available sample event{events.length === 1 ? "" : "s"}. This view does not provide complete activity coverage.
      </p>
    </div>
  );
}

export { GovernanceAuditPage };
