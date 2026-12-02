"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CircleAlert,
  LoaderCircle,
  Plug,
  RefreshCw,
  Unplug,
} from "lucide-react";
import { PageHeader } from "@/components/layout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useIntegrations } from "./integrations-context";
import {
  integrationCategoryLabels,
  integrationHealthLabels,
} from "./integration-labels";
import {
  formatDemoActivity,
  IntegrationIcon,
  IntegrationStatusBadge,
} from "./integration-components";
import type {
  IntegrationConfigField,
} from "./types";

type IntegrationStep = "details" | "configuration" | "review";
type BusyAction = "connect" | "disconnect" | null;
const DEMO_CREDENTIAL_MARKER = "DEMO-ONLY";

function IntegrationDetail({ integrationId }: { integrationId: string }) {
  const {
    integrations,
    connectDemoIntegration,
    disconnectDemoIntegration,
  } = useIntegrations();
  const integration = integrations.find((item) => item.id === integrationId);
  const [step, setStep] = useState<IntegrationStep>("details");
  const [configuration, setConfiguration] = useState<Record<string, string>>({});
  const [simulateError, setSimulateError] = useState(false);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  if (!integration) {
    return (
      <EmptyState
        title="Integration not found"
        description="This entry is not part of the current illustrative catalogue."
        icon={CircleAlert}
        action={
          <Link
            href="/integrations"
            className={buttonVariants({ variant: "outline" })}
          >
            <ArrowLeft aria-hidden="true" />
            Back to integrations
          </Link>
        }
      />
    );
  }

  const currentIntegration = integration;
  const isConnected = currentIntegration.status === "connected-demo";

  function startConfiguration() {
    const savedSummary = currentIntegration.demoConfigurationSummary ?? {};
    const nextConfiguration: Record<string, string> = {};
    for (const field of currentIntegration.configurationSchema.fields) {
      nextConfiguration[field.id] =
        field.type === "demo-credential" ? "" : savedSummary[field.id] ?? "";
    }
    setConfiguration(nextConfiguration);
    setFormError("");
    setActionError("");
    setSuccessMessage("");
    setSimulateError(false);
    setStep("configuration");
  }

  function updateField(fieldId: string, value: string) {
    setConfiguration((current) => ({ ...current, [fieldId]: value }));
    setFormError("");
  }

  function validateConfiguration(
    event: FormEvent<HTMLFormElement>,
  ): string | undefined {
    event.preventDefault();
    for (const field of currentIntegration.configurationSchema.fields) {
      const value = configuration[field.id]?.trim() ?? "";
      if (field.required && !value) {
        return `${field.label} is required.`;
      }
      if (field.type === "demo-credential" && value !== DEMO_CREDENTIAL_MARKER) {
        return `For safety, select only the fixed ${DEMO_CREDENTIAL_MARKER} placeholder. Never enter real credentials or secrets.`;
      }
      if (field.type === "url" && value) {
        try {
          const parsed = new URL(value);
          if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
            return `${field.label} must use http or https.`;
          }
        } catch {
          return `Enter a valid URL for ${field.label}.`;
        }
      }
    }
    return undefined;
  }

  function handleConfigurationSubmit(event: FormEvent<HTMLFormElement>) {
    const validationError = validateConfiguration(event);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setFormError("");
    setActionError("");
    setStep("review");
  }

  function safeConfigurationSummary() {
    return Object.fromEntries(
      currentIntegration.configurationSchema.fields
        .filter((field) => field.type !== "demo-credential")
        .map((field) => [
          field.id,
          configuration[field.id]?.trim() ?? "",
        ]),
    );
  }

  async function handleConfirmConnection() {
    setBusyAction("connect");
    setActionError("");
    setSuccessMessage("");
    await new Promise((resolve) => setTimeout(resolve, 650));
    const result = connectDemoIntegration(
      currentIntegration.id,
      safeConfigurationSummary(),
      simulateError,
    );
    setBusyAction(null);
    if (!result) {
      setActionError("This catalogue entry is no longer available.");
      return;
    }
    if (result === "error-demo") {
      setActionError(
        "Simulated connection failed. No external service request was sent. You can change the demo error option and retry.",
      );
      return;
    }
    setStep("details");
    setSuccessMessage(
      "Demo connection recorded. No external service was contacted or connected.",
    );
  }

  async function handleDisconnect() {
    setBusyAction("disconnect");
    setActionError("");
    setSuccessMessage("");
    await new Promise((resolve) => setTimeout(resolve, 450));
    const result = disconnectDemoIntegration(currentIntegration.id);
    setBusyAction(null);
    if (!result) {
      setActionError("This catalogue entry is no longer available.");
      return;
    }
    setSuccessMessage(
      "Demo connection removed. No external service was disconnected.",
    );
  }

  function renderField(field: IntegrationConfigField) {
    const fieldValue = configuration[field.id] ?? "";
    const isMockCredential = field.type === "demo-credential";
    return (
      <div key={field.id} className="space-y-1.5">
        <Label htmlFor={`integration-${field.id}`}>
          {field.label}
          {field.required ? <span aria-hidden="true"> *</span> : null}
        </Label>
        {isMockCredential ? (
          <select
            id={`integration-${field.id}`}
            value={fieldValue}
            onChange={(event) => updateField(field.id, event.target.value)}
            required={field.required}
            aria-describedby={`integration-${field.id}-help`}
            className="h-9 w-full rounded-md border border-input bg-surface px-3 text-control"
          >
            <option value="">Select a demo-only placeholder</option>
            <option value={DEMO_CREDENTIAL_MARKER}>{DEMO_CREDENTIAL_MARKER}</option>
          </select>
        ) : (
          <Input
            id={`integration-${field.id}`}
            type={field.type === "url" ? "url" : "text"}
            value={fieldValue}
            onChange={(event) => updateField(field.id, event.target.value)}
            required={field.required}
            autoComplete="off"
            placeholder={field.placeholder}
            aria-describedby={`integration-${field.id}-help`}
          />
        )}
        <p
          id={`integration-${field.id}-help`}
          className="text-metadata text-muted-foreground"
        >
          {field.helpText}
        </p>
        {isMockCredential ? (
          <p className="text-metadata font-medium text-warning-foreground">
            Only the DEMO-ONLY placeholder is selectable; its value is never stored.
          </p>
        ) : null}
      </div>
    );
  }

  const categoryLabel = integrationCategoryLabels[currentIntegration.category];

  return (
    <div className="space-y-6">
      <Link
        href="/integrations"
        className="inline-flex min-h-8 items-center gap-2 text-control font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to integrations
      </Link>
      <PageHeader
        title={currentIntegration.name}
        description={currentIntegration.description}
        actions={<IntegrationStatusBadge status={currentIntegration.status} />}
      />
      <Alert variant="info">
        <AlertDescription>
          This is a local integration demonstration. No credentials are
          collected, and no external API, account, agent, or service is
          contacted.
        </AlertDescription>
      </Alert>

      {successMessage ? (
        <Alert variant="success" aria-live="polite">
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      ) : null}
      {actionError && step === "details" ? (
        <Alert variant="destructive">
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]">
        <div className="min-w-0 space-y-6">
          {step === "details" ? (
            <Card>
              <CardHeader>
                <h2 className="text-card-title font-semibold">Overview</h2>
                <p className="text-metadata text-muted-foreground">
                  {categoryLabel} · Provider metadata: {currentIntegration.provider}
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <h3 className="text-control font-semibold">Capabilities</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {currentIntegration.capabilities.map((capability) => (
                      <Badge key={capability} variant="outline">
                        {capability}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-control font-semibold">
                    Configuration requirements
                  </h3>
                  <ul className="mt-2 space-y-2 text-body text-muted-foreground">
                    {currentIntegration.configurationSchema.fields.map(
                      (field) => (
                        <li key={field.id} className="break-words">
                          <span className="font-medium text-foreground">
                            {field.label}
                          </span>
                          {field.required ? " · Required for this demo" : " · Optional"}
                          <span className="block text-metadata">
                            {field.helpText}
                          </span>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
                {currentIntegration.demoConfigurationSummary &&
                Object.keys(currentIntegration.demoConfigurationSummary)
                  .length ? (
                  <div>
                    <h3 className="text-control font-semibold">
                      Saved demo configuration
                    </h3>
                    <dl className="mt-2 space-y-1 text-metadata">
                      {Object.entries(
                        currentIntegration.demoConfigurationSummary,
                      ).map(([key, value]) => (
                        <div
                          key={key}
                          className="flex flex-wrap gap-x-2 break-words"
                        >
                          <dt className="font-medium">{key}:</dt>
                          <dd className="text-muted-foreground">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-2 text-metadata text-muted-foreground">
                      Only non-sensitive demo labels are retained in memory.
                    </p>
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  {!isConnected ? (
                    <Button type="button" onClick={startConfiguration}>
                      <Plug aria-hidden="true" />
                      {currentIntegration.status === "error-demo"
                        ? "Retry demo setup"
                        : "Connect (demo)"}
                    </Button>
                  ) : (
                    <>
                      <Button type="button" onClick={startConfiguration}>
                        <RefreshCw aria-hidden="true" />
                        Reconfigure (demo)
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={busyAction !== null}
                        onClick={handleDisconnect}
                      >
                        {busyAction === "disconnect" ? (
                          <LoaderCircle
                            className="animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Unplug aria-hidden="true" />
                        )}
                        Disconnect (demo)
                      </Button>
                    </>
                  )}
                </div>
                {busyAction === "disconnect" ? (
                  <p role="status" className="text-metadata text-muted-foreground">
                    Updating simulated connection state…
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          {step === "configuration" ? (
            <Card>
              <CardHeader>
                <h2 className="text-card-title font-semibold">
                  Configure demo setup
                </h2>
                <p className="text-metadata text-muted-foreground">
                  Step 1 of 2 · Use sample values only; never paste credentials.
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <form
                  onSubmit={handleConfigurationSubmit}
                  className="space-y-4"
                  noValidate
                >
                  {currentIntegration.configurationSchema.fields.map(renderField)}
                  {formError ? (
                    <Alert variant="destructive">
                      <AlertDescription>{formError}</AlertDescription>
                    </Alert>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit">Review configuration</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep("details")}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ) : null}

          {step === "review" ? (
            <Card>
              <CardHeader>
                <h2 className="text-card-title font-semibold">
                  Review demo configuration
                </h2>
                <p className="text-metadata text-muted-foreground">
                  Step 2 of 2 · Confirming updates only local in-memory demo
                  state.
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <dl className="space-y-3">
                  {currentIntegration.configurationSchema.fields.map((field) => (
                    <div
                      key={field.id}
                      className="grid min-w-0 gap-1 border-b border-border pb-3 sm:grid-cols-[minmax(10rem,0.4fr)_minmax(0,1fr)]"
                    >
                      <dt className="text-control font-medium">{field.label}</dt>
                      <dd className="break-words text-control text-muted-foreground">
                        {field.type === "demo-credential"
                          ? "DEMO-ONLY accepted; raw entry is discarded and not stored."
                          : configuration[field.id] || "Not provided"}
                      </dd>
                    </div>
                  ))}
                </dl>
                <label className="flex items-start gap-2 rounded-md border border-border p-3 text-control">
                  <input
                    type="checkbox"
                    checked={simulateError}
                    onChange={(event) => setSimulateError(event.target.checked)}
                    className="mt-0.5 size-4 accent-primary"
                  />
                  <span>
                    Simulate a connection error for this test
                    <span className="mt-1 block text-metadata text-muted-foreground">
                      No request will be sent either way.
                    </span>
                  </span>
                </label>
                {actionError ? (
                  <Alert variant="destructive">
                    <AlertDescription>{actionError}</AlertDescription>
                  </Alert>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={handleConfirmConnection}
                  >
                    {busyAction === "connect" ? (
                      <>
                        <LoaderCircle
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        Simulating…
                      </>
                    ) : (
                      <>
                        <Check aria-hidden="true" />
                        Confirm demo connection
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busyAction !== null}
                    onClick={() => {
                      setActionError("");
                      setStep("configuration");
                    }}
                  >
                    Back to configuration
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busyAction !== null}
                    onClick={() => setStep("details")}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>

        <aside className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-card-title font-semibold">Setup instructions</h2>
              <p className="text-metadata text-muted-foreground">
                Illustrative guidance only. Nothing is sent to {currentIntegration.provider}.
              </p>
            </CardHeader>
            <CardContent>
              <ol className="list-inside list-decimal space-y-3 text-body text-muted-foreground">
                {currentIntegration.configurationSchema.setupInstructions.map(
                  (instruction, index) => (
                    <li key={`${instruction}-${index}`}>{instruction}</li>
                  ),
                )}
              </ol>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <h2 className="text-card-title font-semibold">Demo connection status</h2>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <IntegrationIcon category={currentIntegration.iconKey} />
                <IntegrationStatusBadge status={currentIntegration.status} />
              </div>
              <p className="text-control text-muted-foreground">
                Health: {integrationHealthLabels[currentIntegration.health]}
              </p>
              {currentIntegration.demoError ? (
                <p className="break-words text-metadata text-warning-foreground">
                  {currentIntegration.demoError}
                </p>
              ) : null}
              <div>
                <p className="text-metadata font-medium">Last demo activity</p>
                <p className="mt-1 break-words text-metadata text-muted-foreground">
                  {formatDemoActivity(currentIntegration.lastDemoActivity)}
                </p>
              </div>
              {step !== "details" ? (
                <p role="status" className="text-metadata text-muted-foreground">
                  {step === "configuration"
                    ? "Configuration step"
                    : "Review step"}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export { IntegrationDetail };
