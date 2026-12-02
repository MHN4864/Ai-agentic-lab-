import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell/app-shell";
import { GovernanceProvider } from "@/features/governance/governance-context";
import { IntegrationProvider } from "@/features/integrations/integrations-context";
import { WorkforceDirectoryProvider } from "@/features/members/workforce-directory-context";
import { ProjectsProvider } from "@/features/projects/projects-context";
import { ReviewsProvider } from "@/features/reviews/reviews-context";
import { SettingsProvider } from "@/features/settings/settings-context";
import { TasksProvider } from "@/features/tasks/tasks-context";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <ProjectsProvider>
      <WorkforceDirectoryProvider>
        <GovernanceProvider>
          <TasksProvider>
            <ReviewsProvider>
              <IntegrationProvider>
                <SettingsProvider>
                  <AppShell>{children}</AppShell>
                </SettingsProvider>
              </IntegrationProvider>
            </ReviewsProvider>
          </TasksProvider>
        </GovernanceProvider>
      </WorkforceDirectoryProvider>
    </ProjectsProvider>
  );
}
