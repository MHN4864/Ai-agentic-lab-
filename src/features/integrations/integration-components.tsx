"use client";

import {
  Bot,
  Code2,
  Database,
  FolderKanban,
  MessageSquareText,
  Plug,
  type LucideIcon,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { integrationStatusLabels, integrationStatusTones } from "./integration-labels";
import type {
  DemoIntegrationStatus,
  IntegrationCategory,
} from "./types";

const categoryIcons: Record<IntegrationCategory, LucideIcon> = {
  "agent-framework": Bot,
  communication: MessageSquareText,
  "project-management": FolderKanban,
  "developer-tools": Code2,
  "data-storage": Database,
};

function IntegrationIcon({
  category,
  className = "size-5",
}: {
  category: IntegrationCategory;
  className?: string;
}) {
  const Icon = categoryIcons[category] ?? Plug;
  return <Icon className={className} aria-hidden="true" />;
}

function IntegrationStatusBadge({
  status,
}: {
  status: DemoIntegrationStatus;
}) {
  return (
    <StatusBadge
      tone={integrationStatusTones[status]}
      category="Demo connection status"
    >
      {integrationStatusLabels[status]}
    </StatusBadge>
  );
}

function formatDemoActivity(value?: string) {
  if (!value) return "No demo activity yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Demo activity unavailable";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export {
  formatDemoActivity,
  IntegrationIcon,
  IntegrationStatusBadge,
};
