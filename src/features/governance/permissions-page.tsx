"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  GovernanceDemoNotice,
  GovernanceNavigation,
} from "./governance-components";
import { permissionDemoData } from "./demo-data";
import { permissionCategoryLabels } from "./governance-labels";
import { useGovernance } from "./governance-context";

function PermissionsPage() {
  const { roles } = useGovernance();
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const visibleRoles = selectedRoleId
    ? roles.filter((role) => role.id === selectedRoleId)
    : roles;
  const categoryOrder = Object.keys(permissionCategoryLabels) as Array<
    keyof typeof permissionCategoryLabels
  >;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Permission definitions"
        description="Explore the illustrative capabilities associated with each organizational role."
      />
      <GovernanceNavigation active="permissions" />
      <GovernanceDemoNotice />
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-card-title font-semibold">Demo permission matrix</h2>
              <p className="text-metadata text-muted-foreground">
                These definitions do not grant or restrict actual access.
              </p>
            </div>
            <div className="min-w-0 space-y-1.5 sm:w-64">
              <Label htmlFor="permission-role-filter">Focus on a role</Label>
              <select
                id="permission-role-filter"
                value={selectedRoleId}
                onChange={(event) => setSelectedRoleId(event.target.value)}
                className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control"
              >
                <option value="">All roles</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {categoryOrder.map((category) => {
            const permissions = permissionDemoData.filter(
              (permission) => permission.category === category,
            );
            if (!permissions.length) return null;
            return (
              <section key={category} aria-label={permissionCategoryLabels[category]} className="space-y-2">
                <h3 className="text-control font-semibold">{permissionCategoryLabels[category]}</h3>
                <div className="overflow-x-auto rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-56">Capability</TableHead>
                        {visibleRoles.map((role) => (
                          <TableHead key={role.id} className="min-w-32">{role.name}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {permissions.map((permission) => (
                        <TableRow key={permission.id}>
                          <TableCell>
                            <p className="font-medium">{permission.name}</p>
                            <p className="mt-1 max-w-md text-metadata text-muted-foreground">{permission.description}</p>
                          </TableCell>
                          {visibleRoles.map((role) => {
                            const included = role.permissionIds.includes(permission.id);
                            return (
                              <TableCell key={role.id}>
                                {included ? (
                                  <Badge variant="secondary">Included</Badge>
                                ) : (
                                  <span className="text-metadata text-muted-foreground">Not listed</span>
                                )}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </section>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

export { PermissionsPage };
