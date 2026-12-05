"use client";

import React, { useState } from "react";
import Image from "next/image";
import { KeyRound, Link2, Save, ShieldCheck, Unplug, UserPlus } from "lucide-react";
import {
  Button,
  Card,
  ConfirmModal,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { BrandProfile, IntegrationRecord, WorkspaceRole } from "@/lib/api-types";

export default function SettingsPage() {
  const {
    integrations,
    brand,
    members,
    contentItems,
    researchReports,
    activeWorkspace,
    canManageSettings,
    connectIntegration,
    disconnectIntegration,
    updateBrandProfile,
    inviteMember,
    updateMember,
  } = useWorkspace();

  const [tab, setTab] = useState<"connections" | "brand" | "members" | "plan">(
    "connections"
  );
  const [brandForm, setBrandForm] = useState<BrandProfile>(brand);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [disconnectTarget, setDisconnectTarget] =
    useState<IntegrationRecord | null>(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [isSavingBrand, setIsSavingBrand] = useState(false);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>("editor");
  const [isInviting, setIsInviting] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const handleOAuthConnect = async (item: IntegrationRecord) => {
    if (connectingId || !canManageSettings) return;
    setErrorToast(null);
    setConnectingId(item.id);
    try {
      await connectIntegration(item.id);
      setToast(`Connected ${item.display_name} via backend OAuth.`);
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to connect integration."
      );
    } finally {
      setConnectingId(null);
    }
  };

  const handleConfirmDisconnect = async () => {
    if (!disconnectTarget || isDisconnecting) return;
    setErrorToast(null);
    setIsDisconnecting(true);
    try {
      await disconnectIntegration(disconnectTarget.id);
      setToast(`Disconnected ${disconnectTarget.display_name}.`);
      setDisconnectTarget(null);
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to disconnect integration."
      );
    } finally {
      setIsDisconnecting(false);
    }
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingBrand || !canManageSettings) return;
    setErrorToast(null);
    setIsSavingBrand(true);
    try {
      await updateBrandProfile(brandForm);
      setToast("Brand profile saved across workspace.");
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to save brand profile."
      );
    } finally {
      setIsSavingBrand(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || isInviting) return;
    setErrorToast(null);
    setIsInviting(true);
    try {
      await inviteMember(inviteEmail.trim(), inviteRole);
      setInviteEmail("");
      setToast("Workspace member invitation sent.");
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to invite member."
      );
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      <ToastBanner
        message={errorToast}
        tone="error"
        onDismiss={() => setErrorToast(null)}
      />

      {/* Clean 3-Tab Switcher */}
      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        {(
          [
            { id: "connections", label: "Integrations" },
            { id: "brand", label: "Brand Profile" },
            { id: "members", label: `Team Members (${members.length})` },
            { id: "plan", label: "Plan & Usage" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              if (t.id === "brand") setBrandForm(brand);
              setTab(t.id);
            }}
            className={`px-4 py-2 rounded-[10px] text-sm font-medium transition-colors cursor-pointer ${
              tab === t.id
                ? "bg-soft-green text-forest font-semibold border border-light-green"
                : "text-slate-copy hover:bg-surface hover:text-forest"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "connections" && (
        <div className="space-y-4">
          <Card className="p-4 bg-soft-green/70 border-light-green flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-forest shrink-0 mt-0.5" />
            <p className="text-xs text-forest leading-relaxed">
              <strong>Zero client-side secrets:</strong> OpenAI API keys and
              social OAuth tokens are stored exclusively in the FastAPI backend
              secret vault and never exposed to the browser.
            </p>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {integrations.map((item) => (
              <Card key={item.id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold text-forest">
                      {item.display_name}
                    </span>
                    <StatusBadge
                      label={item.status}
                      tone={
                        item.status === "connected"
                          ? "success"
                          : item.status === "action_required"
                            ? "warning"
                            : "neutral"
                      }
                    />
                  </div>
                  <p className="text-xs text-slate-copy">
                    {item.scopes.join(" · ")}
                  </p>
                  <p className="text-[11px] font-mono text-muted-copy break-all">
                    {item.connect_endpoint}
                  </p>
                </div>

                {item.category === "AI Provider" ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-forest bg-soft-green px-3 py-2 rounded-[10px] w-fit">
                    <KeyRound className="w-3.5 h-3.5" />
                    Server-side vault managed
                  </span>
                ) : (
                  canManageSettings && (
                    <div>
                      {item.status === "connected" ? (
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
                          {item.status === "action_required"
                            ? "Reconnect OAuth"
                            : "Connect"}
                        </Button>
                      )}
                    </div>
                  )
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "brand" && (
        <Card className="p-6 max-w-2xl space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-border-subtle">
            <div className="w-12 h-12 rounded-[12px] bg-white border border-border-subtle p-1 flex items-center justify-center shrink-0 overflow-hidden">
              <Image
                src="/devopsminders-logo.jpg"
                alt={`${brandForm.company_name} logo`}
                width={40}
                height={40}
                className="w-full h-full object-contain rounded-[8px]"
              />
            </div>
            <div>
              <h2 className="text-base font-semibold text-forest">
                {brandForm.company_name} Brand Profile
              </h2>
              <p className="text-xs text-muted-copy">
                PUT /api/v1/brand-profile
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveBrand} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bp-company" className="block text-xs font-medium text-forest mb-1">
                  Company name
                </label>
                <input
                  id="bp-company"
                  type="text"
                  required
                  disabled={!canManageSettings}
                  value={brandForm.company_name ?? activeWorkspace.name}
                  onChange={(e) =>
                    setBrandForm({ ...brandForm, company_name: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                />
              </div>
              <div>
                <label htmlFor="bp-tz" className="block text-xs font-medium text-forest mb-1">
                  Workspace timezone
                </label>
                <select
                  id="bp-tz"
                  disabled={!canManageSettings}
                  value={brandForm.timezone ?? activeWorkspace.timezone}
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
            </div>

            <div>
              <label htmlFor="bp-services" className="block text-xs font-medium text-forest mb-1">
                Flagship AI solutions (comma-separated)
              </label>
              <input
                id="bp-services"
                type="text"
                disabled={!canManageSettings}
                value={brandForm.services.join(", ")}
                onChange={(e) =>
                  setBrandForm({
                    ...brandForm,
                    services: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>

            <div>
              <label htmlFor="bp-audience" className="block text-xs font-medium text-forest mb-1">
                Target audience
              </label>
              <textarea
                id="bp-audience"
                rows={2}
                disabled={!canManageSettings}
                value={brandForm.audience}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, audience: e.target.value })
                }
                className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>

            <div>
              <label htmlFor="bp-voice" className="block text-xs font-medium text-forest mb-1">
                Voice &amp; tone
              </label>
              <textarea
                id="bp-voice"
                rows={3}
                disabled={!canManageSettings}
                value={brandForm.tone}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, tone: e.target.value })
                }
                className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>

            <div>
              <label htmlFor="bp-cta" className="block text-xs font-medium text-forest mb-1">
                Default CTA
              </label>
              <input
                id="bp-cta"
                type="text"
                disabled={!canManageSettings}
                value={brandForm.default_cta}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, default_cta: e.target.value })
                }
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>

            {canManageSettings && (
              <Button type="submit" loading={isSavingBrand} loadingText="Saving...">
                <Save className="w-4 h-4" />
                Save brand profile
              </Button>
            )}
          </form>
        </Card>
      )}

      {tab === "members" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 p-5 space-y-3">
            <h2 className="text-base font-semibold text-forest">
              {activeWorkspace.name} members
            </h2>
            <div className="space-y-2">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-[10px] border border-border-subtle flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-forest truncate">
                      {m.name || m.email}
                    </div>
                    <div className="text-xs text-muted-copy truncate">
                      {m.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {canManageSettings && m.role !== "owner" ? (
                      <>
                        <select
                          aria-label={`Role for ${m.email}`}
                          value={m.role}
                          onChange={async (e) => {
                            setErrorToast(null);
                            try {
                              await updateMember(m.id, {
                                role: e.target.value as WorkspaceRole,
                              });
                              setToast(`Updated role for ${m.email}.`);
                            } catch (err) {
                              setErrorToast(
                                err instanceof Error
                                  ? err.message
                                  : "Unable to update member role."
                              );
                            }
                          }}
                          className="min-h-[32px] px-2 rounded-[8px] border border-border-subtle text-xs text-forest bg-surface"
                        >
                          <option value="admin">admin</option>
                          <option value="editor">editor</option>
                          <option value="viewer">viewer</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            setErrorToast(null);
                            try {
                              await updateMember(m.id, {
                                status:
                                  m.status === "active"
                                    ? "suspended"
                                    : "active",
                              });
                              setToast(`Updated status for ${m.email}.`);
                            } catch (err) {
                              setErrorToast(
                                err instanceof Error
                                  ? err.message
                                  : "Unable to update member status."
                              );
                            }
                          }}
                          className="text-xs px-2.5 py-1 rounded-[8px] border border-border-subtle text-forest hover:bg-offwhite cursor-pointer"
                        >
                          {m.status === "active" ? "Suspend" : "Activate"}
                        </button>
                      </>
                    ) : (
                      <StatusBadge
                        label={`${m.role} · ${m.status}`}
                        tone={m.status === "active" ? "success" : "warning"}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {canManageSettings && (
            <Card className="lg:col-span-5 p-5 space-y-4">
              <h2 className="text-base font-semibold text-forest">
                Invite team member
              </h2>
              <form onSubmit={handleInviteMember} className="space-y-3">
                <input
                  type="email"
                  required
                  placeholder="teammate@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                />
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as WorkspaceRole)}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
                <Button
                  type="submit"
                  className="w-full"
                  loading={isInviting}
                  loadingText="Inviting..."
                >
                  <UserPlus className="w-4 h-4" />
                  Send invite
                </Button>
              </form>
            </Card>
          )}
        </div>
      )}

      {tab === "plan" && (
        <Card className="p-6 max-w-2xl space-y-5">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div>
              <h2 className="text-lg font-semibold text-forest">
                {activeWorkspace.name} · {activeWorkspace.plan} Plan
              </h2>
              <p className="text-xs text-slate-copy mt-0.5">
                Multi-tenant workspace quota &amp; monthly usage limits
              </p>
            </div>
            <StatusBadge label="Active" tone="success" />
          </div>

          <div className="space-y-4 text-sm">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-copy">AI Content Drafts</span>
                <span className="font-semibold text-forest">
                  {contentItems.filter((c) => c.ai_generated).length} / 50
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-soft-green overflow-hidden">
                <div
                  className="h-full bg-forest rounded-full"
                  style={{
                    width: `${Math.min(100, contentItems.filter((c) => c.ai_generated).length * 2)}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-copy">Market Research Jobs</span>
                <span className="font-semibold text-forest">
                  {researchReports.length} / 20
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-soft-green overflow-hidden">
                <div
                  className="h-full bg-forest rounded-full"
                  style={{
                    width: `${Math.min(100, researchReports.length * 5)}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-copy">Workspace Team Seats</span>
                <span className="font-semibold text-forest">
                  {members.length} / 5
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-soft-green overflow-hidden">
                <div
                  className="h-full bg-forest rounded-full"
                  style={{
                    width: `${Math.min(100, members.length * 20)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </Card>
      )}

      <ConfirmModal
        open={disconnectTarget !== null}
        loading={isDisconnecting}
        title={`Disconnect ${disconnectTarget?.display_name}?`}
        description={`Disconnecting ${disconnectTarget?.display_name} will pause publishing and analytics sync until reconnected.`}
        confirmLabel="Confirm disconnect"
        confirmVariant="danger"
        onConfirm={handleConfirmDisconnect}
        onCancel={() => setDisconnectTarget(null)}
      />
    </div>
  );
}
