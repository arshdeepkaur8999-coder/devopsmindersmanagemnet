"use client";

import React, { useState } from "react";
import Image from "next/image";
import { KeyRound, Link2, Save, ShieldCheck, Unplug } from "lucide-react";
import {
  Button,
  Card,
  ConfirmModal,
  PageHeader,
  StatePanel,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { BrandProfile, IntegrationItem, ScreenStateMode } from "@/lib/types";

export default function SettingsPage() {
  const {
    integrations,
    brand,
    connectIntegration,
    disconnectIntegration,
    updateBrandProfile,
  } = useWorkspace();
  const [stateMode, setStateMode] = useState<ScreenStateMode>("ready");
  const [brandForm, setBrandForm] = useState<BrandProfile>(brand);
  const [disconnectTarget, setDisconnectTarget] =
    useState<IntegrationItem | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [isSavingBrand, setIsSavingBrand] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const handleOAuthConnect = (item: IntegrationItem) => {
    if (connectingId) return;
    setConnectingId(item.id);
    window.setTimeout(() => {
      connectIntegration(item.id);
      setConnectingId(null);
      setToast(
        `Initiated backend OAuth flow (${item.oauthStartPath}) and connected ${item.name}. Analytics updated.`
      );
    }, 600);
  };

  const handleConfirmDisconnect = () => {
    if (!disconnectTarget || isDisconnecting) return;
    setIsDisconnecting(true);
    window.setTimeout(() => {
      disconnectIntegration(disconnectTarget.id);
      setIsDisconnecting(false);
      setToast(
        `Disconnected ${disconnectTarget.name}. Analytics will now display "Not connected" for this channel.`
      );
      setDisconnectTarget(null);
    }, 450);
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingBrand) return;
    setIsSavingBrand(true);
    window.setTimeout(() => {
      updateBrandProfile(brandForm);
      setIsSavingBrand(false);
      setToast(
        "Brand profile saved. Changes apply to workspace timezone and all future generated content."
      );
    }, 450);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrations & Brand Settings"
        description="Connect social accounts through backend OAuth routes, review permissions, and manage your brand voice profile."
        stateMode={stateMode}
        onStateModeChange={setStateMode}
      />

      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {stateMode !== "ready" ? (
        <StatePanel
          mode={stateMode}
          title={
            stateMode === "empty" ? "No integrations configured" : undefined
          }
          message={
            stateMode === "empty"
              ? "Connect your social channels and brand profile to enable publishing and analytics."
              : undefined
          }
          actionLabel="Return to Live Data"
          onAction={() => setStateMode("ready")}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4 min-w-0">
            <Card className="p-4 bg-soft-green/70 border-light-green flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-forest shrink-0 mt-0.5" />
              <div className="text-xs text-forest leading-relaxed">
                <strong>Zero client-side secrets:</strong> OpenAI API keys and
                social OAuth tokens are stored exclusively in the backend secret
                vault and are never rendered in browser code or local storage.
              </div>
            </Card>

            <Card className="p-5 space-y-4">
              <h2 className="text-lg font-semibold text-forest">
                Connected Services &amp; OAuth
              </h2>
              <div className="space-y-3">
                {integrations.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-[12px] border border-border-subtle bg-offwhite/50 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-forest">
                          {item.name}
                        </span>
                        <StatusBadge
                          label={item.status}
                          tone={
                            item.status === "Connected"
                              ? "success"
                              : item.status === "Action Required"
                                ? "warning"
                                : "neutral"
                          }
                        />
                        <span className="text-[11px] text-muted-copy">
                          {item.category}
                        </span>
                      </div>
                      {item.accountLabel && (
                        <p className="text-xs text-slate-copy">
                          Account: {item.accountLabel}
                        </p>
                      )}
                      <p className="text-xs text-muted-copy">
                        Permissions: {item.permissions.join(" · ")}
                      </p>
                      <p className="text-[11px] font-mono text-muted-copy break-all">
                        Backend route: {item.oauthStartPath}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.status === "Connected" ? (
                        item.category === "AI Provider" ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-forest bg-soft-green px-3 py-2 rounded-[10px] border border-light-green">
                            <KeyRound className="w-3.5 h-3.5" />
                            Vault Managed
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setDisconnectTarget(item)}
                          >
                            <Unplug className="w-4 h-4" />
                            Disconnect
                          </Button>
                        )
                      ) : (
                        <Button
                          size="sm"
                          loading={connectingId === item.id}
                          loadingText="Connecting..."
                          onClick={() => handleOAuthConnect(item)}
                        >
                          <Link2 className="w-4 h-4" />
                          {item.status === "Action Required"
                            ? "Reconnect OAuth"
                            : "Connect"}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5 min-w-0">
            <Card className="p-4 sm:p-6 min-w-0">
              <div className="flex items-center gap-3 pb-4 border-b border-border-subtle">
                <div className="w-12 h-12 rounded-[12px] bg-white border border-border-subtle p-1 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                  <Image
                    src="/devopsminders-logo.jpg"
                    alt={`${brandForm.companyName} logo`}
                    width={40}
                    height={40}
                    className="w-full h-full object-contain rounded-[8px]"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-forest truncate">
                    Brand Profile
                  </h2>
                  <p className="text-xs text-slate-copy mt-0.5 truncate">
                    {brandForm.companyName} · Guides future AI drafts &amp; timezone
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveBrand} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="bp-company"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Company Name
                  </label>
                  <input
                    id="bp-company"
                    type="text"
                    required
                    value={brandForm.companyName}
                    onChange={(e) =>
                      setBrandForm({
                        ...brandForm,
                        companyName: e.target.value,
                      })
                    }
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bp-tagline"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Positioning Tagline
                  </label>
                  <input
                    id="bp-tagline"
                    type="text"
                    value={brandForm.tagline}
                    onChange={(e) =>
                      setBrandForm({ ...brandForm, tagline: e.target.value })
                    }
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bp-audience"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Primary Target Audience
                  </label>
                  <textarea
                    id="bp-audience"
                    rows={2}
                    value={brandForm.primaryAudience}
                    onChange={(e) =>
                      setBrandForm({
                        ...brandForm,
                        primaryAudience: e.target.value,
                      })
                    }
                    className="w-full p-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bp-voice"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Voice &amp; Tone Guidelines
                  </label>
                  <textarea
                    id="bp-voice"
                    rows={3}
                    value={brandForm.voiceGuidelines}
                    onChange={(e) =>
                      setBrandForm({
                        ...brandForm,
                        voiceGuidelines: e.target.value,
                      })
                    }
                    className="w-full p-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bp-cta"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Default Call to Action
                  </label>
                  <input
                    id="bp-cta"
                    type="text"
                    value={brandForm.defaultCta}
                    onChange={(e) =>
                      setBrandForm({ ...brandForm, defaultCta: e.target.value })
                    }
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bp-tz"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Workspace Timezone
                  </label>
                  <select
                    id="bp-tz"
                    value={brandForm.timezone}
                    onChange={(e) =>
                      setBrandForm({ ...brandForm, timezone: e.target.value })
                    }
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">America/New_York (ET)</option>
                    <option value="Europe/London">Europe/London (GMT/BST)</option>
                  </select>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  loading={isSavingBrand}
                  loadingText="Saving Profile..."
                >
                  <Save className="w-4 h-4" />
                  Save Brand Profile
                </Button>
              </form>
            </Card>
          </div>
        </div>
      )}

      <ConfirmModal
        open={disconnectTarget !== null}
        loading={isDisconnecting}
        title={`Disconnect ${disconnectTarget?.name}?`}
        description={`Disconnecting ${disconnectTarget?.name} will pause scheduled publishing and analytics sync for this channel until reconnected via backend OAuth.`}
        confirmLabel="Confirm Disconnect"
        confirmVariant="danger"
        onConfirm={handleConfirmDisconnect}
        onCancel={() => setDisconnectTarget(null)}
      />
    </div>
  );
}
