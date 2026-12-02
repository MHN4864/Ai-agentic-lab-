"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useWorkforceDirectory } from "@/features/members/workforce-directory-context";
import {
  defaultAgentDefaults,
  defaultAppearanceSettings,
  defaultGeneralSettings,
  defaultNotificationSettings,
  defaultWorkspaceAccess,
  defaultWorkspacePreferences,
} from "./demo-data";
import type {
  AgentDefaults,
  AppearanceSettings,
  GeneralSettings,
  InviteMemberResult,
  InviteMemberValues,
  NotificationSettings,
  WorkspacePreferences,
  WorkspaceRole,
} from "./types";

type SettingsContextValue = {
  general: GeneralSettings;
  preferences: WorkspacePreferences;
  agentDefaults: AgentDefaults;
  notifications: NotificationSettings;
  appearance: AppearanceSettings;
  accessMembers: ReturnType<typeof useWorkforceDirectory>["members"][number][];
  accessRole: (memberId: string) => WorkspaceRole;
  updateGeneral: (settings: GeneralSettings) => void;
  updatePreferences: (settings: Partial<WorkspacePreferences>) => void;
  updateAgentDefaults: (settings: Partial<AgentDefaults>) => void;
  updateNotification: (
    category: keyof NotificationSettings,
    channel: keyof NotificationSettings[keyof NotificationSettings],
    enabled: boolean,
  ) => void;
  resetNotifications: () => void;
  updateAppearance: (settings: Partial<AppearanceSettings>) => void;
  updateAccessRole: (memberId: string, role: WorkspaceRole) => boolean;
  inviteMember: (values: InviteMemberValues) => InviteMemberResult;
  removeAccessMember: (memberId: string) => boolean;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

function SettingsProvider({ children }: { children: ReactNode }) {
  const { members, createMember } = useWorkforceDirectory();
  const [general, setGeneral] = useState(defaultGeneralSettings);
  const [preferences, setPreferences] = useState(defaultWorkspacePreferences);
  const [agentDefaults, setAgentDefaults] = useState(defaultAgentDefaults);
  const [notifications, setNotifications] = useState(defaultNotificationSettings);
  const [appearance, setAppearance] = useState(defaultAppearanceSettings);
  const [accessRoles, setAccessRoles] = useState(
    () =>
      new Map(
        defaultWorkspaceAccess.map(({ memberId, role }) => [memberId, role]),
      ),
  );
  const [removedMemberIds, setRemovedMemberIds] = useState<string[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    const applyAppearance = () => {
      const shouldUseDark =
        appearance.theme === "dark" ||
        (appearance.theme === "system" && systemTheme.matches);
      root.classList.toggle("dark", shouldUseDark);
      root.dataset.density = appearance.density;
      root.dataset.dashboardLayout = appearance.dashboardLayout;
    };

    applyAppearance();
    if (appearance.theme !== "system") return;

    systemTheme.addEventListener("change", applyAppearance);
    return () => systemTheme.removeEventListener("change", applyAppearance);
  }, [appearance]);

  const updateGeneral = useCallback((settings: GeneralSettings) => {
    setGeneral(settings);
  }, []);

  const updatePreferences = useCallback(
    (settings: Partial<WorkspacePreferences>) => {
      setPreferences((current) => ({ ...current, ...settings }));
    },
    [],
  );

  const updateAgentDefaults = useCallback((settings: Partial<AgentDefaults>) => {
    setAgentDefaults((current) => ({ ...current, ...settings }));
  }, []);

  const updateNotification = useCallback(
    (
      category: keyof NotificationSettings,
      channel: keyof NotificationSettings[keyof NotificationSettings],
      enabled: boolean,
    ) => {
      setNotifications((current) => ({
        ...current,
        [category]: { ...current[category], [channel]: enabled },
      }));
    },
    [],
  );

  const resetNotifications = useCallback(() => {
    setNotifications(defaultNotificationSettings);
  }, []);

  const updateAppearance = useCallback(
    (settings: Partial<AppearanceSettings>) => {
      setAppearance((current) => ({ ...current, ...settings }));
    },
    [],
  );

  const accessMembers = useMemo(
    () => members.filter((member) => !removedMemberIds.includes(member.id)),
    [members, removedMemberIds],
  );

  const accessRole = useCallback(
    (memberId: string) => accessRoles.get(memberId) ?? "member",
    [accessRoles],
  );

  const updateAccessRole = useCallback(
    (memberId: string, role: WorkspaceRole) => {
      if (!members.some((member) => member.id === memberId) || removedMemberIds.includes(memberId)) {
        return false;
      }
      setAccessRoles((current) => new Map(current).set(memberId, role));
      return true;
    },
    [members, removedMemberIds],
  );

  const inviteMember = useCallback(
    (values: InviteMemberValues): InviteMemberResult => {
      const name = values.name.trim();
      const email = values.email.trim().toLocaleLowerCase();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return {
          success: false,
          message: "Enter a name and a valid email address.",
        };
      }
      if (members.some((member) => member.email.toLocaleLowerCase() === email)) {
        return {
          success: false,
          message: "A directory member already uses this email address.",
        };
      }

      const member = createMember({
        name,
        email,
        roleTitle: "Workspace member",
        status: "invited",
        teamId: "",
      });
      if (!member) {
        return {
          success: false,
          message: "The demo invitation could not be created. Try again.",
        };
      }

      setAccessRoles((current) => new Map(current).set(member.id, values.role));
      return { success: true, memberId: member.id };
    },
    [createMember, members],
  );

  const removeAccessMember = useCallback(
    (memberId: string) => {
      if (!members.some((member) => member.id === memberId)) return false;
      setRemovedMemberIds((current) =>
        current.includes(memberId) ? current : [...current, memberId],
      );
      return true;
    },
    [members],
  );

  const value = useMemo(
    () => ({
      general,
      preferences,
      agentDefaults,
      notifications,
      appearance,
      accessMembers,
      accessRole,
      updateGeneral,
      updatePreferences,
      updateAgentDefaults,
      updateNotification,
      resetNotifications,
      updateAppearance,
      updateAccessRole,
      inviteMember,
      removeAccessMember,
    }),
    [
      accessMembers,
      accessRole,
      agentDefaults,
      appearance,
      general,
      inviteMember,
      notifications,
      preferences,
      removeAccessMember,
      resetNotifications,
      updateAccessRole,
      updateAgentDefaults,
      updateAppearance,
      updateGeneral,
      updateNotification,
      updatePreferences,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

function useWorkspaceSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useWorkspaceSettings must be used within SettingsProvider.");
  }
  return context;
}

export { SettingsProvider, useWorkspaceSettings };
