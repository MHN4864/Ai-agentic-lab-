"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useWorkforceDirectory } from "@/features/members/workforce-directory-context";
import { governanceEventDemoData, policyDemoData, roleDemoData } from "./demo-data";
import type {
  GovernanceEvent,
  GovernancePolicy,
  GovernanceRole,
  PolicyFormValues,
} from "./types";

type GovernanceContextValue = {
  roles: GovernanceRole[];
  policies: GovernancePolicy[];
  events: GovernanceEvent[];
  reassignMemberRole: (
    memberId: string,
    roleId: string,
  ) => GovernanceRole | undefined;
  createPolicy: (
    values: PolicyFormValues,
  ) => GovernancePolicy | undefined;
  updatePolicy: (
    policyId: string,
    values: PolicyFormValues,
  ) => GovernancePolicy | undefined;
  changePolicyStatus: (
    policyId: string,
    status: GovernancePolicy["status"],
  ) => GovernancePolicy | undefined;
};

const GovernanceContext = createContext<GovernanceContextValue | null>(null);

function nextPolicyId(policies: GovernancePolicy[]) {
  const nextNumber =
    Math.max(
      0,
      ...policies.map((policy) => Number(policy.id.replace(/^POL-/, "")) || 0),
    ) + 1;
  return `POL-${String(nextNumber).padStart(3, "0")}`;
}

function GovernanceProvider({ children }: { children: ReactNode }) {
  const { members } = useWorkforceDirectory();
  const [roles, setRoles] = useState(roleDemoData);
  const [policies, setPolicies] = useState(policyDemoData);
  const [events, setEvents] = useState(governanceEventDemoData);

  const recordEvent = useCallback(
    (event: Omit<GovernanceEvent, "id" | "occurredAt">) => {
      setEvents((current) => [
        {
          ...event,
          id: `GOV-E${String(current.length + 1).padStart(3, "0")}`,
          occurredAt: new Date().toISOString(),
        },
        ...current,
      ]);
    },
    [],
  );

  const reassignMemberRole = useCallback(
    (memberId: string, roleId: string) => {
      const target = roles.find((role) => role.id === roleId);
      const member = members.find((candidate) => candidate.id === memberId);
      if (!target || !member) return undefined;

      const updatedTarget = {
        ...target,
        memberIds: target.memberIds.includes(memberId)
          ? target.memberIds
          : [...target.memberIds, memberId],
      };
      setRoles((current) =>
        current.map((role) => {
          if (role.id === roleId) return updatedTarget;
          if (!role.memberIds.includes(memberId)) return role;
          return {
            ...role,
            memberIds: role.memberIds.filter((id) => id !== memberId),
          };
        }),
      );
      recordEvent({
        event: "Role assigned",
        actorLabel: "Demo role manager",
        resource: `${member.name} · ${target.name}`,
        resourceType: "member",
        resourceId: member.id,
        category: "role",
        outcome: "updated",
      });
      return updatedTarget;
    },
    [members, recordEvent, roles],
  );

  const normalizePolicy = useCallback(
    (values: PolicyFormValues) => {
      if (
        values.ownerMemberId &&
        !members.some((member) => member.id === values.ownerMemberId)
      ) {
        return undefined;
      }

      return {
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category,
        status: values.status,
        scope: [...new Set(values.scope.map((scope) => scope.trim()).filter(Boolean))],
        ...(values.ownerMemberId
          ? { ownerMemberId: values.ownerMemberId }
          : {}),
        relatedControls: [
          ...new Set(
            values.relatedControls.map((control) => control.trim()).filter(Boolean),
          ),
        ],
      };
    },
    [members],
  );

  const createPolicy = useCallback(
    (values: PolicyFormValues) => {
      const normalized = normalizePolicy(values);
      if (!normalized?.name || !normalized.description || !normalized.scope.length) {
        return undefined;
      }
      const policy: GovernancePolicy = {
        id: nextPolicyId(policies),
        ...normalized,
        lastUpdated: new Date().toISOString(),
      };
      setPolicies((current) => [policy, ...current]);
      recordEvent({
        event: policy.status === "active" ? "Policy activated" : "Policy created",
        actorLabel: "Demo policy manager",
        resource: policy.name,
        resourceType: "policy",
        resourceId: policy.id,
        category: "policy",
        outcome: "configured",
      });
      return policy;
    },
    [normalizePolicy, policies, recordEvent],
  );

  const updatePolicy = useCallback(
    (policyId: string, values: PolicyFormValues) => {
      const existing = policies.find((policy) => policy.id === policyId);
      const normalized = normalizePolicy(values);
      if (
        !existing ||
        !normalized?.name ||
        !normalized.description ||
        !normalized.scope.length
      ) {
        return undefined;
      }
      const updated: GovernancePolicy = {
        ...existing,
        ...normalized,
        lastUpdated: new Date().toISOString(),
      };
      setPolicies((current) =>
        current.map((policy) => (policy.id === policyId ? updated : policy)),
      );
      recordEvent({
        event: "Policy updated",
        actorLabel: "Demo policy manager",
        resource: updated.name,
        resourceType: "policy",
        resourceId: updated.id,
        category: "policy",
        outcome: "updated",
      });
      return updated;
    },
    [normalizePolicy, policies, recordEvent],
  );

  const changePolicyStatus = useCallback(
    (policyId: string, status: GovernancePolicy["status"]) => {
      const existing = policies.find((policy) => policy.id === policyId);
      if (!existing) return undefined;
      const updated = {
        ...existing,
        status,
        lastUpdated: new Date().toISOString(),
      };
      setPolicies((current) =>
        current.map((policy) => (policy.id === policyId ? updated : policy)),
      );
      recordEvent({
        event: `Policy status changed to ${status}`,
        actorLabel: "Demo policy manager",
        resource: updated.name,
        resourceType: "policy",
        resourceId: updated.id,
        category: "policy",
        outcome: status === "archived" ? "archived" : "updated",
      });
      return updated;
    },
    [policies, recordEvent],
  );

  const value = useMemo(
    () => ({
      roles,
      policies,
      events,
      reassignMemberRole,
      createPolicy,
      updatePolicy,
      changePolicyStatus,
    }),
    [
      roles,
      policies,
      events,
      reassignMemberRole,
      createPolicy,
      updatePolicy,
      changePolicyStatus,
    ],
  );

  return (
    <GovernanceContext.Provider value={value}>
      {children}
    </GovernanceContext.Provider>
  );
}

function useGovernance() {
  const context = useContext(GovernanceContext);
  if (!context) {
    throw new Error("useGovernance must be used within GovernanceProvider.");
  }
  return context;
}

export { GovernanceProvider, useGovernance };
