"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleAlert, FilterX, Plus, Search, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWorkforceDirectory } from "@/features/members/workforce-directory-context";
import {
  formatGovernanceTimestamp,
  GovernanceDemoNotice,
  GovernanceNavigation,
  PolicyStatusBadge,
} from "./governance-components";
import { useGovernance } from "./governance-context";
import {
  policyCategoryLabels,
  policyStatusLabels,
} from "./governance-labels";
import type {
  GovernancePolicy,
  PolicyCategory,
  PolicyFormValues,
  PolicyStatus,
} from "./types";

const policyScopes = [
  "Organization",
  "Members",
  "Teams",
  "Agents",
  "Projects",
  "Tasks",
  "Reviews",
  "Executions",
  "Usage",
  "Integrations",
  "Settings",
];
const policyCategories = Object.keys(policyCategoryLabels) as PolicyCategory[];
const policyStatuses = Object.keys(policyStatusLabels) as PolicyStatus[];

function PolicyForm({
  initialPolicy,
  submitLabel,
  onSubmit,
}: {
  initialPolicy?: GovernancePolicy;
  submitLabel: string;
  onSubmit: (values: PolicyFormValues) => void;
}) {
  const { members } = useWorkforceDirectory();
  const [name, setName] = useState(initialPolicy?.name ?? "");
  const [description, setDescription] = useState(initialPolicy?.description ?? "");
  const [category, setCategory] = useState<PolicyCategory>(
    initialPolicy?.category ?? "agent-onboarding",
  );
  const [status, setStatus] = useState<PolicyStatus>(
    initialPolicy?.status ?? "draft",
  );
  const [scope, setScope] = useState<string[]>(initialPolicy?.scope ?? []);
  const [ownerMemberId, setOwnerMemberId] = useState(
    initialPolicy?.ownerMemberId ?? "",
  );
  const [relatedControls, setRelatedControls] = useState(
    initialPolicy?.relatedControls.join("\n") ?? "",
  );
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !description.trim()) {
      setError("Enter a policy name and description.");
      return;
    }
    if (!scope.length) {
      setError("Select at least one affected resource type.");
      return;
    }
    if (ownerMemberId && !members.some((member) => member.id === ownerMemberId)) {
      setError("Choose an existing member as the owner, or leave the owner unassigned.");
      return;
    }
    onSubmit({
      name,
      description,
      category,
      status,
      scope,
      ownerMemberId,
      relatedControls: relatedControls.split("\n"),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="policy-name">Policy name <span aria-hidden="true">*</span></Label>
          <Input
            id="policy-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={120}
            placeholder="e.g. Human review for external deliverables"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="policy-category">Category</Label>
          <Select value={category} onValueChange={(value) => value && setCategory(value as PolicyCategory)}>
            <SelectTrigger id="policy-category">
              <SelectValue>{policyCategoryLabels[category]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {policyCategories.map((value) => (
                <SelectItem key={value} value={value}>{policyCategoryLabels[value]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="policy-status">Demo status</Label>
          <Select value={status} onValueChange={(value) => value && setStatus(value as PolicyStatus)}>
            <SelectTrigger id="policy-status">
              <SelectValue>{policyStatusLabels[status]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {policyStatuses.map((value) => (
                <SelectItem key={value} value={value}>{policyStatusLabels[value]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="policy-description">Description <span aria-hidden="true">*</span></Label>
          <textarea
            id="policy-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            maxLength={1000}
            rows={4}
            className="w-full resize-y rounded-md border border-input bg-surface px-3 py-2 text-control"
            placeholder="Describe this illustrative governance policy."
          />
        </div>
        <fieldset className="space-y-2 sm:col-span-2">
          <legend className="text-control font-medium">Affected resource types <span aria-hidden="true">*</span></legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {policyScopes.map((value) => (
              <label key={value} className="flex min-h-9 items-center gap-2 rounded-md border border-border px-3 text-control">
                <input
                  type="checkbox"
                  checked={scope.includes(value)}
                  onChange={(event) => {
                    setScope((current) =>
                      event.target.checked
                        ? [...current, value]
                        : current.filter((entry) => entry !== value),
                    );
                    setError("");
                  }}
                  className="size-4 accent-primary"
                />
                {value}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="space-y-1.5">
          <Label htmlFor="policy-owner">Owner</Label>
          <select
            id="policy-owner"
            value={ownerMemberId}
            onChange={(event) => setOwnerMemberId(event.target.value)}
            className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control"
          >
            <option value="">Unassigned</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="policy-controls">Related governance controls</Label>
          <textarea
            id="policy-controls"
            value={relatedControls}
            onChange={(event) => setRelatedControls(event.target.value)}
            rows={3}
            className="w-full resize-y rounded-md border border-input bg-surface px-3 py-2 text-control"
            placeholder="One illustrative control per line"
          />
        </div>
      </div>
      {error ? (
        <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit">{submitLabel}</Button>
        <Link href="/governance/policies" className={buttonVariants({ variant: "outline" })}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

function PoliciesRegistry() {
  const { policies } = useGovernance();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const filtered = policies
    .filter((policy) => statusFilter === "all" || policy.status === statusFilter)
    .filter((policy) => categoryFilter === "all" || policy.category === categoryFilter)
    .filter((policy) =>
      `${policy.name} ${policy.description} ${policy.scope.join(" ")}`
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase()),
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Governance policies"
        description="Manage illustrative policy records and their documented scope."
        actions={
          <Link href="/governance/policies/new" className={buttonVariants()}>
            <Plus aria-hidden="true" />
            New policy
          </Link>
        }
      />
      <GovernanceNavigation active="policies" />
      <GovernanceDemoNotice />
      <Card>
        <CardHeader>
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_12rem_16rem]">
            <div className="space-y-1.5">
              <Label htmlFor="policy-search">Search policies</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="policy-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="pl-9"
                  placeholder="Name, description, or scope"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="policy-status-filter">Status</Label>
              <select id="policy-status-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control">
                <option value="all">All statuses</option>
                {policyStatuses.map((status) => <option key={status} value={status}>{policyStatusLabels[status]}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="policy-category-filter">Category</Label>
              <select id="policy-category-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control">
                <option value="all">All categories</option>
                {policyCategories.map((category) => <option key={category} value={category}>{policyCategoryLabels[category]}</option>)}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length ? (
            <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((policy) => (
                <Link
                  key={policy.id}
                  href={`/governance/policies/${policy.id}`}
                  className="min-w-0 rounded-lg border border-border p-4 transition-colors hover:bg-muted/30"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="min-w-0 font-semibold">{policy.name}</h2>
                    <PolicyStatusBadge status={policy.status} />
                  </div>
                  <p className="mt-2 text-metadata text-muted-foreground">{policyCategoryLabels[policy.category]}</p>
                  <p className="mt-3 line-clamp-3 text-body text-muted-foreground">{policy.description}</p>
                  <p className="mt-3 break-words text-metadata">
                    Scope: <span className="text-muted-foreground">{policy.scope.join(", ")}</span>
                  </p>
                  <p className="mt-1 text-metadata text-muted-foreground">
                    Updated {formatGovernanceTimestamp(policy.lastUpdated)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title={policies.length ? "No policies match" : "No policies configured"}
              description={policies.length ? "Adjust the search or filters to see policy records." : "Create an illustrative policy record to begin."}
              icon={policies.length ? FilterX : ShieldCheck}
              action={
                policies.length ? (
                  <Button variant="outline" onClick={() => {
                    setQuery("");
                    setStatusFilter("all");
                    setCategoryFilter("all");
                  }}>
                    Clear filters
                  </Button>
                ) : (
                  <Link href="/governance/policies/new" className={buttonVariants()}>
                    <Plus aria-hidden="true" />
                    Create policy
                  </Link>
                )
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PolicyDetail({ policyId }: { policyId: string }) {
  const { policies, changePolicyStatus } = useGovernance();
  const { members } = useWorkforceDirectory();
  const policy = policies.find((candidate) => candidate.id === policyId);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!policy) {
    return (
      <EmptyState
        title="Policy not found"
        description="This policy is not available in the current demonstration data."
        icon={CircleAlert}
        action={<Link href="/governance/policies" className={buttonVariants({ variant: "outline" })}><ArrowLeft aria-hidden="true" />Back to policies</Link>}
      />
    );
  }

  const activePolicy = policy;
  const owner = members.find((member) => member.id === policy.ownerMemberId);
  function handleStatusChange(status: PolicyStatus) {
    const updated = changePolicyStatus(activePolicy.id, status);
    if (!updated) {
      setError("The policy is no longer available.");
      setMessage("");
      return;
    }
    setMessage(`Demo policy status updated to ${policyStatusLabels[status]}. No policy evaluation or enforcement occurred.`);
    setError("");
  }

  return (
    <div className="space-y-6">
      <Link href="/governance/policies" className="inline-flex min-h-8 items-center gap-2 text-control font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to policies
      </Link>
      <PageHeader
        title={policy.name}
        description={policy.description}
        actions={<Link href={`/governance/policies/${policy.id}/edit`} className={buttonVariants({ variant: "outline" })}>Edit policy</Link>}
      />
      <GovernanceDemoNotice />
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-card-title font-semibold">Policy record</h2>
            <PolicyStatusBadge status={policy.status} />
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-metadata text-muted-foreground">Category</p>
            <p className="mt-1 text-control font-medium">{policyCategoryLabels[policy.category]}</p>
          </div>
          <div>
            <p className="text-metadata text-muted-foreground">Owner</p>
            {owner ? (
              <Link href={`/members/${owner.id}`} className="mt-1 inline-block text-control font-medium text-primary hover:underline">{owner.name}</Link>
            ) : (
              <p className="mt-1 text-control text-muted-foreground">Unavailable or unassigned</p>
            )}
          </div>
          <div>
            <p className="text-metadata text-muted-foreground">Scope</p>
            <p className="mt-1 break-words text-control">{policy.scope.join(", ") || "No scope specified"}</p>
          </div>
          <div>
            <p className="text-metadata text-muted-foreground">Last updated</p>
            <p className="mt-1 text-control">{formatGovernanceTimestamp(policy.lastUpdated)}</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <h2 className="text-card-title font-semibold">Related governance controls</h2>
          <p className="text-metadata text-muted-foreground">Documented examples only; not evaluated or enforced.</p>
        </CardHeader>
        <CardContent>
          {policy.relatedControls.length ? (
            <ul className="list-inside list-disc space-y-2 text-control">
              {policy.relatedControls.map((control, index) => <li key={`${control}-${index}`}>{control}</li>)}
            </ul>
          ) : (
            <p className="text-body text-muted-foreground">No related controls are documented.</p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <h2 className="text-card-title font-semibold">Change demo status</h2>
          <p className="text-metadata text-muted-foreground">This updates the sample record only and has no effect on access or agent behavior.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {policyStatuses.filter((status) => status !== policy.status).map((status) => (
              <Button key={status} type="button" variant="outline" onClick={() => handleStatusChange(status)}>
                Mark {policyStatusLabels[status]}
              </Button>
            ))}
          </div>
          {error ? <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert> : null}
          {message ? <Alert><AlertDescription>{message}</AlertDescription></Alert> : null}
        </CardContent>
      </Card>
    </div>
  );
}

function PolicyEditor({
  policyId,
  mode,
}: {
  policyId?: string;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const { policies, createPolicy, updatePolicy } = useGovernance();
  const policy = policyId
    ? policies.find((candidate) => candidate.id === policyId)
    : undefined;
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (mode === "edit" && !policy) {
    return (
      <EmptyState
        title="Policy not found"
        description="This policy is not available to edit in the current demonstration data."
        icon={CircleAlert}
        action={<Link href="/governance/policies" className={buttonVariants({ variant: "outline" })}><ArrowLeft aria-hidden="true" />Back to policies</Link>}
      />
    );
  }

  const targetPolicyId = policy?.id;
  function handleSubmit(values: PolicyFormValues) {
    const saved = mode === "create"
      ? createPolicy(values)
      : targetPolicyId
        ? updatePolicy(targetPolicyId, values)
        : undefined;
    if (!saved) {
      setError("The policy could not be saved. Check the name, description, scope, and owner.");
      setSuccess("");
      return;
    }
    router.push(`/governance/policies/${saved.id}`);
  }

  return (
    <div className="space-y-6">
      <Link href={policy ? `/governance/policies/${policy.id}` : "/governance/policies"} className="inline-flex min-h-8 items-center gap-2 text-control font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to policies
      </Link>
      <PageHeader
        title={mode === "create" ? "Create policy" : "Edit policy"}
        description="This form updates illustrative local demo state only."
      />
      <GovernanceDemoNotice />
      <Card>
        <CardContent className="pt-6">
          <PolicyForm
            key={policy?.id ?? "new-policy"}
            initialPolicy={policy}
            submitLabel={mode === "create" ? "Create demo policy" : "Save demo changes"}
            onSubmit={handleSubmit}
          />
          {error ? <Alert className="mt-4" variant="destructive"><AlertDescription>{error}</AlertDescription></Alert> : null}
          {success ? <Alert className="mt-4"><AlertDescription>{success}</AlertDescription></Alert> : null}
        </CardContent>
      </Card>
    </div>
  );
}

export { PoliciesRegistry, PolicyDetail, PolicyEditor };
