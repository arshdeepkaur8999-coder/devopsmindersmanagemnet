"use client";

import React, { useState } from "react";
import Image from "next/image";
import { KeyRound, Link2, Save, ShieldCheck, Unplug, UserPlus } from "lucide-react";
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
import type { BrandProfile, IntegrationRecord, WorkspaceRole } from "@/lib/api-types";

export default function SettingsPage() {
  const {
    integrations,
    brand,
    members,
    activeWorkspace,
    canManageSettings,
    connectIntegration,
    disconnectIntegration,
    updateBrandProfile,
    inviteMember,
  } = useWorkspace();

  const [drawer, setDrawer] = useState<
    null | "social" | "ai" | "brand" | "security" | "members"
  >(null);
  const [brandForm, setBrandForm] = useState<BrandProfile>(brand);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [disconnectTarget, setDisconnectTarget] =
    useState<IntegrationRecord | null>(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [isSavingBrand, setIsSavingBrand] = useState(false);

  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>("editor");
  const [isInviting, setIsInviting] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const socialChannels = integrations.filter((i) => i.category === "Social");
  const connectedSocial = socialChannels.filter((i) => i.status === "connected");
  const connectedSocialNames = connectedSocial
    .map((i) => i.display_name)
    .join(", ");

  const handleOAuthConnect = (item: IntegrationRecord) => {
    if (connectingId || !canManageSettings) return;
    setConnectingId(item.id);
    window.setTimeout(async () => {
      await connectIntegration(item.id);
      setConnectingId(null);
      setDrawer(null);
      setToast(`Connected ${item.display_name} via backend OAuth. Analytics updated.`);
    }, 450);
  };

  const handleConfirmDisconnect = () => {
    if (!disconnectTarget || isDisconnecting) return;
    setIsDisconnecting(true);
    window.setTimeout(async () => {
      await disconnectIntegration(disconnectTarget.id);
      setIsDisconnecting(false);
      setDisconnectTarget(null);
      setDrawer(null);
      setToast(`Disconnected ${disconnectTarget.display_name}.`);
    }, 400);
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingBrand || !canManageSettings) return;
    setIsSavingBrand(true);
    window.setTimeout(async () => {
      await updateBrandProfile(brandForm);
      setIsSavingBrand(false);
      setDrawer(null);
      setToast("Brand profile saved and applied across workspace.");
    }, 400);
  };

  const handleInviteMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim() || isInviting) return;
    setIsInviting(true);
    window.setTimeout(async () => {
      await inviteMember(inviteName.trim(), inviteEmail.trim(), inviteRole);
      setInviteName("");
      setInviteEmail("");
      setIsInviting(false);
      setToast("Workspace member invitation sent.");
    }, 350);
  };

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Social channels"
          value={String(connectedSocial.length)}
          caption={
            connectedSocial.length > 0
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
          label="Team members"
          value={String(members.length)}
          caption={`${activeWorkspace.name} (${activeWorkspace.plan})`}
          onClick={() => setDrawer("members")}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="Social connections"
          lines={[
            `Social channels connected: ${connectedSocial.length} of ${socialChannels.length}${connectedSocialNames ? ` (${connectedSocialNames})` : ""}`,
            "OAuth begins strictly through backend routes",
            "Permissions and review may be required",
          ]}
          actionLabel="Connect"
          onAction={() => setDrawer("social")}
        />

        <ActionCard
          title="AI provider & Members"
          lines={[
            "OpenAI key stored server-side",
            `Workspace members: ${members.length} (Owner, Admin, Editor, Viewer)`,
            "Invite teammates and manage roles",
          ]}
          actionLabel="Manage"
          onAction={() => setDrawer("members")}
        />

        <ActionCard
          title="Brand identity"
          lines={[
            `Company: ${brand.company_name} · TZ: ${brand.timezone}`,
            `Audience: ${brand.audience}`,
            `Default CTA: ${brand.default_cta}`,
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

      <SlideDrawer
        open={drawer === "social"}
        title="Social & CRM connections"
        subtitle="POST /api/v1/integrations/{provider}/connect"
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
                  Route: {item.connect_endpoint}
                </p>
                {canManageSettings && (
                  <div className="pt-1">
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
                )}
              </div>
            ))}
        </div>
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "members"}
        title="Workspace members & roles"
        subtitle={`POST /api/v1/workspaces/${activeWorkspace.id}/members`}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-5">
          <div className="space-y-2">
            {members.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-[10px] border border-border-subtle flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-forest truncate">
                    {m.name}
                  </div>
                  <div className="text-xs text-muted-copy truncate">{m.email}</div>
                </div>
                <StatusBadge
                  label={`${m.role} · ${m.status}`}
                  tone={m.status === "active" ? "success" : "warning"}
                />
              </div>
            ))}
          </div>

          {canManageSettings && (
            <form
              onSubmit={handleInviteMember}
              className="pt-4 border-t border-border-subtle space-y-3"
            >
              <h3 className="text-sm font-semibold text-forest">
                Invite team member
              </h3>
              <input
                type="text"
                required
                placeholder="Full name"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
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
                Send workspace invite
              </Button>
            </form>
          )}
        </div>
      </SlideDrawer>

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
        </div>
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "brand"}
        title="Edit brand profile"
        subtitle="PUT /api/v1/brand-profile"
        onClose={() => setDrawer(null)}
      >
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
          <div className="min-w-0">
            <div className="text-sm font-semibold text-forest truncate">
              {brandForm.company_name}
            </div>
            <div className="text-xs text-muted-copy">
              Official workspace logo active
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveBrand} className="space-y-4">
          <div>
            <label htmlFor="bp-company" className="block text-xs font-medium text-forest mb-1">
              Company name
            </label>
            <input
              id="bp-company"
              type="text"
              required
              disabled={!canManageSettings}
              value={brandForm.company_name}
              onChange={(e) =>
                setBrandForm({ ...brandForm, company_name: e.target.value })
              }
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label htmlFor="bp-services" className="block text-xs font-medium text-forest mb-1">
              Flagship AI services
            </label>
            <input
              id="bp-services"
              type="text"
              disabled={!canManageSettings}
              value={brandForm.services}
              onChange={(e) =>
                setBrandForm({ ...brandForm, services: e.target.value })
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
          <div>
            <label htmlFor="bp-tz" className="block text-xs font-medium text-forest mb-1">
              Workspace timezone
            </label>
            <select
              id="bp-tz"
              disabled={!canManageSettings}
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
          {canManageSettings && (
            <Button
              type="submit"
              className="w-full"
              loading={isSavingBrand}
              loadingText="Saving..."
            >
              <Save className="w-4 h-4" />
              Save brand profile
            </Button>
          )}
        </form>
      </SlideDrawer>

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
            JWT access tokens and refresh-token rotation connect directly to
            your FastAPI backend under <code className="text-xs">/api/v1</code>.
          </div>
        </div>
      </SlideDrawer>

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
