"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert, FilterX, Search, UsersRound } from "lucide-react";
import { PageHeader } from "@/components/layout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useWorkforceDirectory } from "@/features/members/workforce-directory-context";
import {
  GovernanceDemoNotice,
  GovernanceNavigation,
} from "./governance-components";
import { useGovernance } from "./governance-context";
import { permissionDemoData } from "./demo-data";

function RolesRegistry() {
  const { roles } = useGovernance();
  const { members } = useWorkforceDirectory();
  const [query, setQuery] = useState("");
  const filteredRoles = roles.filter((role) =>
    `${role.name} ${role.description} ${role.responsibility}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizational roles"
        description="Illustrative responsibility groupings, distinct from job titles and team membership."
      />
      <GovernanceNavigation active="roles" />
      <GovernanceDemoNotice />
      <Card>
        <CardHeader>
          <div className="space-y-1.5">
            <Label htmlFor="governance-role-search">Search roles</Label>
            <div className="relative max-w-lg">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="governance-role-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="pl-9"
                placeholder="Role name or responsibility"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredRoles.length ? (
            <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredRoles.map((role) => (
                <Card key={role.id} className="min-w-0">
                  <CardHeader>
                    <h2 className="text-card-title font-semibold">{role.name}</h2>
                    <p className="text-body text-muted-foreground">{role.description}</p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-metadata text-muted-foreground">
                      {role.responsibility}
                    </p>
                    <p className="text-control">
                      <span className="font-semibold tabular-nums">{role.memberIds.length}</span>
                      {" "}assigned member{role.memberIds.length === 1 ? "" : "s"}
                      <span className="text-muted-foreground"> · {role.permissionIds.length} demo capabilities</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {role.memberIds.slice(0, 4).map((memberId) => {
                        const member = members.find((candidate) => candidate.id === memberId);
                        return member ? (
                          <Link
                            key={memberId}
                            href={`/members/${member.id}`}
                            className="rounded-full border border-border px-2.5 py-1 text-metadata hover:bg-muted"
                          >
                            {member.name}
                          </Link>
                        ) : (
                          <span key={memberId} className="text-metadata text-muted-foreground">
                            Member unavailable
                          </span>
                        );
                      })}
                    </div>
                    <Link
                      href={`/governance/roles/${role.id}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      View role
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No roles match"
              description="Try another role name or responsibility."
              icon={FilterX}
              action={
                query ? (
                  <Button variant="outline" onClick={() => setQuery("")}>
                    Clear search
                  </Button>
                ) : undefined
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function RoleDetail({ roleId }: { roleId: string }) {
  const { roles, reassignMemberRole } = useGovernance();
  const { members } = useWorkforceDirectory();
  const role = roles.find((candidate) => candidate.id === roleId);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  if (!role) {
    return (
      <EmptyState
        title="Role not found"
        description="This role is not part of the current demonstration model."
        icon={CircleAlert}
        action={
          <Link href="/governance/roles" className={buttonVariants({ variant: "outline" })}>
            <ArrowLeft aria-hidden="true" />
            Back to roles
          </Link>
        }
      />
    );
  }

  const activeRole = role;
  function handleAssign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedMemberId) {
      setError("Choose an existing member.");
      return;
    }
    const member = members.find((candidate) => candidate.id === selectedMemberId);
    const updated = reassignMemberRole(selectedMemberId, activeRole.id);
    if (!updated || !member) {
      setError("The selected member or role is no longer available.");
      setNotice("");
      return;
    }
    setNotice(`${member.name} is now assigned to ${activeRole.name} in this demo.`);
    setError("");
    setSelectedMemberId("");
  }

  const assignedMembers = role.memberIds
    .map((memberId) => members.find((member) => member.id === memberId))
    .filter((member) => member !== undefined);
  const rolePermissions = permissionDemoData.filter((permission) =>
    activeRole.permissionIds.includes(permission.id),
  );
  const unresolvedMemberReferences = activeRole.memberIds.filter(
    (memberId) => !members.some((member) => member.id === memberId),
  ).length;

  return (
    <div className="space-y-6">
      <Link
        href="/governance/roles"
        className="inline-flex min-h-8 items-center gap-2 text-control font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to roles
      </Link>
      <PageHeader title={activeRole.name} description={activeRole.description} />
      <GovernanceDemoNotice />
      <Card>
        <CardHeader>
          <h2 className="text-card-title font-semibold">Responsibility summary</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-body">          {activeRole.responsibility}</p>
          <p className="text-metadata text-muted-foreground">
            {assignedMembers.length} assigned member{assignedMembers.length === 1 ? "" : "s"} · {rolePermissions.length} illustrative permission capabilities
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-card-title font-semibold">Assigned members</h2>
          <p className="text-metadata text-muted-foreground">
            Assigning a member here changes only demo governance state, not their job title or team.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAssign} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="role-member-assignment">Assign or reassign a member</Label>
              <select
                id="role-member-assignment"
                value={selectedMemberId}
                onChange={(event) => {
                  setSelectedMemberId(event.target.value);
                  setError("");
                  setNotice("");
                }}
                className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control"
              >
                <option value="">Select a member</option>
                {members.map((member) => {
                  const currentRole = roles.find((candidate) =>
                    candidate.memberIds.includes(member.id),
                  );
                  return (
                    <option key={member.id} value={member.id}>
                      {member.name}
                      {currentRole
                        ? ` · currently ${currentRole.name}`
                        : " · no role assigned"}
                    </option>
                  );
                })}
              </select>
            </div>
            <Button type="submit" disabled={!selectedMemberId}>
              Assign role
            </Button>
          </form>
          {error ? (
            <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>
          ) : null}
          {notice ? (
            <Alert><AlertDescription>{notice}</AlertDescription></Alert>
          ) : null}
          {assignedMembers.length ? (
            <div className="overflow-x-auto rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Job title</TableHead>
                    <TableHead>Team</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignedMembers.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <Link href={`/members/${member.id}`} className="font-medium text-primary hover:underline">
                          {member.name}
                        </Link>
                        <p className="text-metadata text-muted-foreground">{member.email}</p>
                      </TableCell>
                      <TableCell>{member.roleTitle}</TableCell>
                      <TableCell>{member.team ?? "Not assigned"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <EmptyState
              title="No members assigned"
              description="Assign a member to this illustrative organizational role."
              icon={UsersRound}
            />
          )}
          {unresolvedMemberReferences > 0 ? (
            <p className="text-metadata text-muted-foreground">
              {unresolvedMemberReferences} role assignment{unresolvedMemberReferences === 1 ? "" : "s"} do not resolve to a current member record.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-card-title font-semibold">Permission categories</h2>
          <p className="text-metadata text-muted-foreground">
            Full matrix shown in <Link href="/governance/permissions" className="text-primary hover:underline">Permissions</Link>.
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {rolePermissions.map((permission) => (
            <Badge key={permission.id} variant="outline">{permission.name}</Badge>
          ))}
          {!rolePermissions.length ? (
            <p className="text-body text-muted-foreground">No permission categories are defined for this role.</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

export { RoleDetail, RolesRegistry };
