"use client";

import React, { useState } from "react";
import Image from "next/image";
import { KeyRound, Link2, Save, ShieldCheck, Unplug } from "lucide-react";
import {
  ActionCard,
  Button,
  ConfirmModal,
  KpiCard,
  SlideDrawer,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { BrandProfile, IntegrationItem } from "@/lib/types";

export default function SettingsPage() {
  const {
    integrations,
    brand,
    connectIntegration,
    disconnectIntegration,
    updateBrandProfile,
  } = useWorkspace();

  const [drawer, setDrawer] = useState<
    null | "social" | "ai" | "brand" | "security"
  >(null);
  const [brandForm, setBrandForm] = useState<BrandProfile>(brand);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [disconnectTarget, setDisconnectTarget] =
    useState<IntegrationItem | null>(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [isSavingBrand, setIsSavingBrand] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const socialChannels = integrations.filter((i) => i.category === "Social");
  const connectedSocialCount = socialChannels.filter(
    (i) => i.status === "Connected"
  ).length;
  const connectedSocialNames = socialChannels
    .filter((i) => i.status === "Connected")
    .map((i) => i.name)
    .join(", ");

  const handleOAuthConnect = (item: IntegrationItem) => {
    if (connectingId) return;
    setConnectingId(item.id);
    window.setTimeout(() => {
      connectIntegration(item.id);
      setConnectingId(null);
      setDrawer(null);
      setToast(`Connected ${item.name} via backend OAuth. Analytics updated.`);
    }, 450);
  };

  const handleConfirmDisconnect = () => {
    if (!disconnectTarget || isDisconnecting) return;
    setIsDisconnecting(true);
    window.setTimeout(() => {
      disconnectIntegration(disconnectTarget.id);
      setIsDisconnecting(false);
      setDisconnectTarget(null);
      setDrawer(null);
      setToast(`Disconnected ${disconnectTarget.name}.`);
    }, 400);
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingBrand) return;
    setIsSavingBrand(true);
    window.setTimeout(() => {
      updateBrandProfile(brandForm);
      setIsSavingBrand(false);
      setDrawer(null);
      setToast("Brand profile saved and applied across workspace.");
    }, 400);
  };

  return (
    <div id="brand" className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {/* Row 1: 3 Clean KPI Cards matching Screen 7 wireframe */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Social channels"
          value={String(connectedSocialCount)}
          caption={
            connectedSocialCount > 0
              ? `Connected: ${connectedSocialNames}`
              : "No social channel connected"
          }
          onClick={() => setDrawer("social")}
        />
        <KpiCard
          label="AI provider"
          value="Ready"
          onClick={() => setDrawer("ai")}
        />
        <KpiCard
          label="Brand profile"
          value="Ready"
          onClick={() => setDrawer("brand")}
        />
      </section>

      {/* Row 2 & 3: Clean 2x2 Action Cards matching Screen 7 wireframe */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="Social connections"
          lines={[
            `Social channels connected: ${connectedSocialCount} of ${socialChannels.length}${connectedSocialNames ? ` (${connectedSocialNames})` : ""}`,
            "OAuth begins strictly through backend routes",
            "Permissions and review may be required",
          ]}
          actionLabel="Connect"
          onAction={() => setDrawer("social")}
        />

        <ActionCard
          title="AI provider"
          lines={[
            "OpenAI key stored server-side",
            "Set model and usage budget",
            "Track cost and failures",
          ]}
          actionLabel="Configure"
          onAction={() => setDrawer("ai")}
        />

        <ActionCard
          title="Brand identity"
          lines={[
            `Company: ${brand.companyName} · TZ: ${brand.timezone}`,
            `Audience: ${brand.primaryAudience}`,
            `Default CTA: ${brand.defaultCta}`,
          ]}
          actionLabel="Edit brand"
          onAction={() => {
            setBrandForm(brand);
            setDrawer("brand");
          }}
        />

        <ActionCard
          title="Security"
          lines={[
            "Never expose secrets in frontend",
            "Use least-privilege scopes",
            "Disconnect and revoke safely",
          ]}
          actionLabel="Security"
          onAction={() => setDrawer("security")}
        />
      </section>

      {/* Social & CRM Connections Drawer */}
      <SlideDrawer
        open={drawer === "social"}
        title="Social & CRM connections"
        subtitle="OAuth starts through backend routes; disconnect requires confirmation."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3">
          {integrations
            .filter((i) => i.category !== "AI Provider")
            .map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-[12px] border border-border-subtle space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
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
                </div>
                <p className="text-xs text-slate-copy">
                  {item.permissions.join(" · ")}
                </p>
                <p className="text-[11px] font-mono text-muted-copy break-all">
                  Route: {item.oauthStartPath}
                </p>
                <div className="pt-1">
                  {item.status === "Connected" ? (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDisconnectTarget(item)}
                    >
                      <Unplug className="w-3.5 h-3.5" />
                      Disconnect
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      loading={connectingId === item.id}
                      loadingText="Connecting..."
                      onClick={() => handleOAuthConnect(item)}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      {item.status === "Action Required"
                        ? "Reconnect OAuth"
                        : "Connect"}
                    </Button>
                  )}
                </div>
              </div>
            ))}
        </div>
      </SlideDrawer>

      {/* AI Provider Drawer */}
      <SlideDrawer
        open={drawer === "ai"}
        title="AI provider configuration"
        subtitle="Credentials are managed exclusively in the server-side vault."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-4 text-sm">
          <div className="p-4 rounded-[12px] bg-soft-green border border-light-green flex items-start gap-3 text-forest">
            <KeyRound className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Backend Vault Managed</p>
              <p className="text-xs text-slate-copy mt-1">
                API keys are never rendered in browser code, local storage, or
                client logs.
              </p>
            </div>
          </div>
          <div className="p-4 rounded-[12px] border border-border-subtle space-y-1">
            <div className="text-xs font-semibold text-forest uppercase">
              Safety Guardrails
            </div>
            <p className="text-xs text-slate-copy">
              All generated posts default to Draft status; research output
              separates sourced facts from AI suggestions.
            </p>
          </div>
        </div>
      </SlideDrawer>

      {/* Brand Identity Editor Drawer */}
      <SlideDrawer
        open={drawer === "brand"}
        title="Edit brand profile"
        subtitle="Updates apply to workspace branding, timezone, and future drafts."
        onClose={() => setDrawer(null)}
      >
        <div className="flex items-center gap-3 pb-4 border-b border-border-subtle">
          <div className="w-12 h-12 rounded-[12px] bg-white border border-border-subtle p-1 flex items-center justify-center shrink-0 overflow-hidden">
            <Image
              src="/devopsminders-logo.jpg"
              alt={`${brandForm.companyName} logo`}
              width={40}
              height={40}
              className="w-full h-full object-contain rounded-[8px]"
            />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-forest truncate">
              {brandForm.companyName}
            </div>
            <div className="text-xs text-muted-copy">
              Official workspace logo active
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveBrand} className="space-y-4">
          <div>
            <label
              htmlFor="bp-company"
              className="block text-xs font-medium text-forest mb-1"
            >
              Company name
            </label>
            <input
              id="bp-company"
              type="text"
              required
              value={brandForm.companyName}
              onChange={(e) =>
                setBrandForm({ ...brandForm, companyName: e.target.value })
              }
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label
              htmlFor="bp-audience"
              className="block text-xs font-medium text-forest mb-1"
            >
              Target audience
            </label>
            <textarea
              id="bp-audience"
              rows={2}
              value={brandForm.primaryAudience}
              onChange={(e) =>
                setBrandForm({ ...brandForm, primaryAudience: e.target.value })
              }
              className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label
              htmlFor="bp-voice"
              className="block text-xs font-medium text-forest mb-1"
            >
              Voice &amp; tone
            </label>
            <textarea
              id="bp-voice"
              rows={3}
              value={brandForm.voiceGuidelines}
              onChange={(e) =>
                setBrandForm({ ...brandForm, voiceGuidelines: e.target.value })
              }
              className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label
              htmlFor="bp-cta"
              className="block text-xs font-medium text-forest mb-1"
            >
              Default CTA
            </label>
            <input
              id="bp-cta"
              type="text"
              value={brandForm.defaultCta}
              onChange={(e) =>
                setBrandForm({ ...brandForm, defaultCta: e.target.value })
              }
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label
              htmlFor="bp-tz"
              className="block text-xs font-medium text-forest mb-1"
            >
              Workspace timezone
            </label>
            <select
              id="bp-tz"
              value={brandForm.timezone}
              onChange={(e) =>
                setBrandForm({ ...brandForm, timezone: e.target.value })
              }
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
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
            loadingText="Saving..."
          >
            <Save className="w-4 h-4" />
            Save brand profile
          </Button>
        </form>
      </SlideDrawer>

      {/* Security Drawer */}
      <SlideDrawer
        open={drawer === "security"}
        title="Security & permissions"
        subtitle="GrowthOS AI frontend security guarantees."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3 text-sm text-forest">
          <div className="p-4 rounded-[12px] bg-soft-green border border-light-green flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
            <span>
              No OpenAI keys or social OAuth tokens exist in client-side code,
              localStorage, or browser logs.
            </span>
          </div>
          <div className="p-4 rounded-[12px] border border-border-subtle text-xs text-slate-copy">
            Least-privilege OAuth scopes are requested via backend endpoints and
            can be revoked safely with confirmation.
          </div>
        </div>
      </SlideDrawer>

      <ConfirmModal
        open={disconnectTarget !== null}
        loading={isDisconnecting}
        title={`Disconnect ${disconnectTarget?.name}?`}
        description={`Disconnecting ${disconnectTarget?.name} will pause publishing and analytics sync until reconnected.`}
        confirmLabel="Confirm disconnect"
        confirmVariant="danger"
        onConfirm={handleConfirmDisconnect}
        onCancel={() => setDisconnectTarget(null)}
      />
    </div>
  );
}
