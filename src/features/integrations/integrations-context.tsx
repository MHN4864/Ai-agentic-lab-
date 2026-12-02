"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { integrationDemoData } from "./demo-data";
import type {
  DemoIntegrationStatus,
  IntegrationRecord,
} from "./types";

type IntegrationContextValue = {
  integrations: IntegrationRecord[];
  connectDemoIntegration: (
    integrationId: string,
    safeConfiguration: Record<string, string>,
    simulateError: boolean,
  ) => DemoIntegrationStatus | undefined;
  disconnectDemoIntegration: (
    integrationId: string,
  ) => IntegrationRecord | undefined;
};

const IntegrationContext = createContext<IntegrationContextValue | null>(null);

function IntegrationProvider({ children }: { children: ReactNode }) {
  const [integrations, setIntegrations] = useState(integrationDemoData);

  const connectDemoIntegration = useCallback(
    (
      integrationId: string,
      safeConfiguration: Record<string, string>,
      simulateError: boolean,
    ) => {
      const current = integrations.find(
        (integration) => integration.id === integrationId,
      );
      if (!current) return undefined;

      const status = simulateError ? "error-demo" : "connected-demo";
      const timestamp = new Date().toISOString();
      setIntegrations((items) =>
        items.map((integration) =>
          integration.id === integrationId
            ? {
                ...integration,
                status,
                health: simulateError ? "attention-demo" : "healthy-demo",
                lastDemoActivity: timestamp,
                demoConfigurationSummary: { ...safeConfiguration },
                demoError: simulateError
                  ? "Simulated connection issue. No external service request was sent."
                  : undefined,
              }
            : integration,
        ),
      );
      return status;
    },
    [integrations],
  );

  const disconnectDemoIntegration = useCallback(
    (integrationId: string) => {
      const current = integrations.find(
        (integration) => integration.id === integrationId,
      );
      if (!current) return undefined;

      const updated: IntegrationRecord = {
        ...current,
        status: "disconnected-demo",
        health: "not-configured-demo",
        lastDemoActivity: new Date().toISOString(),
        demoConfigurationSummary: undefined,
        demoError: undefined,
      };
      setIntegrations((items) =>
        items.map((integration) =>
          integration.id === integrationId ? updated : integration,
        ),
      );
      return updated;
    },
    [integrations],
  );

  const value = useMemo(
    () => ({
      integrations,
      connectDemoIntegration,
      disconnectDemoIntegration,
    }),
    [integrations, connectDemoIntegration, disconnectDemoIntegration],
  );

  return (
    <IntegrationContext.Provider value={value}>
      {children}
    </IntegrationContext.Provider>
  );
}

function useIntegrations() {
  const context = useContext(IntegrationContext);
  if (!context) {
    throw new Error("useIntegrations must be used within IntegrationProvider.");
  }
  return context;
}

export { IntegrationProvider, useIntegrations };
