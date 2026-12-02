"use client";

import {
  Bell,
  Building2,
  ChevronRight,
  CircleUserRound,
  MonitorCog,
  SlidersHorizontal,
  TriangleAlert,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ContentContainer, PageHeader } from "@/components/layout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

const settingsSections: {
  label: string;
  href: string;
  icon: LucideIcon;
}[] = [
  { label: "General", href: "/settings/general", icon: Building2 },
  { label: "Workspace Preferences", href: "/settings/preferences", icon: SlidersHorizontal },
  { label: "Members & Access", href: "/settings/access", icon: UsersRound },
  { label: "Agent Defaults", href: "/settings/agent-defaults", icon: CircleUserRound },
  { label: "Notifications", href: "/settings/notifications", icon: Bell },
  { label: "Appearance", href: "/settings/appearance", icon: MonitorCog },
  { label: "Danger Zone", href: "/settings/danger-zone", icon: TriangleAlert },
];

function SettingsPageFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage workspace details, defaults, access, and display preferences."
      />
      <Alert variant="info">
        <AlertDescription>
          Settings in this preview are demo-only and remain in memory for this
          session. They do not configure backend services or enforce access.
        </AlertDescription>
      </Alert>
      <div className="grid min-w-0 gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav
          aria-label="Settings sections"
          className="min-w-0 space-y-1 lg:sticky lg:top-20 lg:self-start"
        >
          <h2 className="mb-2 px-2 text-metadata font-semibold uppercase tracking-wide text-muted-foreground">
            Workspace settings
          </h2>
          {settingsSections.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-9 min-w-0 items-center gap-2.5 rounded-md px-2.5 text-secondary font-medium text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40",
                  active && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 truncate">{label}</span>
                {active && <ChevronRight className="ml-auto size-3.5 shrink-0" aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>
        <div className="min-w-0 space-y-5">{children}</div>
      </div>
    </ContentContainer>
  );
}

function SettingsSection({
  title,
  description,
  children,
  actions,
}: {
  title: string;
  description: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="min-w-0 space-y-5" aria-labelledby="settings-section-title">
      <header className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 id="settings-section-title" className="break-words text-section-title font-semibold tracking-tight">
            {title}
          </h2>
          <p className="mt-1 max-w-3xl break-words text-secondary text-muted-foreground">
            {description}
          </p>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </header>
      {children}
    </section>
  );
}

function SettingsCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-border bg-surface p-4 shadow-panel sm:p-5", className)}>
      <header className="mb-4">
        <h3 className="text-card-title font-semibold">{title}</h3>
        {description && <p className="mt-1 text-secondary text-muted-foreground">{description}</p>}
      </header>
      {children}
    </section>
  );
}

function SettingsField({
  id,
  label,
  description,
  children,
}: {
  id: string;
  label: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-control font-medium">
        {label}
      </label>
      {children}
      {description && <p className="text-metadata text-muted-foreground">{description}</p>}
    </div>
  );
}

function SettingsSelect({
  id,
  label,
  value,
  options,
  onChange,
  description,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  description?: string;
}) {
  return (
    <SettingsField id={id} label={label} description={description}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full min-w-0 rounded-md border border-input bg-surface px-3 text-control text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </SettingsField>
  );
}

function SettingsSwitchRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-md border border-border p-3"
    >
      <span className="min-w-0">
        <span className="block text-control font-medium">{label}</span>
        <span className="mt-0.5 block text-secondary text-muted-foreground">{description}</span>
      </span>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className="mt-0.5 size-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
    </label>
  );
}

function SettingsOverview() {
  return (
    <SettingsPageFrame>
      <SettingsSection
        title="Workspace configuration"
        description="Choose a section to manage workspace-level preferences and demo defaults."
      >
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {settingsSections.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex min-w-0 items-start gap-3 rounded-lg border border-border bg-surface p-4 shadow-panel outline-none transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground group-hover:text-primary">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block break-words text-control font-semibold">{label}</span>
                <span className="mt-1 block text-secondary text-muted-foreground">
                  Open {label.toLocaleLowerCase()} settings
                </span>
              </span>
              <ChevronRight className="ml-auto mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </SettingsSection>
    </SettingsPageFrame>
  );
}

export {
  SettingsCard,
  SettingsField,
  SettingsOverview,
  SettingsPageFrame,
  SettingsSection,
  SettingsSelect,
  SettingsSwitchRow,
};
