"use client";

import React, { useEffect, useState } from "react";
import { ImagePlus, KeyRound, Link2, Pencil, Plug, Save, ShieldCheck, Unplug, UserPlus } from "lucide-react";
import { uploadMediaFile } from "@/lib/api-client";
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
    user,
    role,
    integrations,
    brand,
    members,
    contentItems,
    researchReports,
    activeWorkspace,
    canManageSettings,
    connectIntegration,
    refreshIntegration,
    disconnectIntegration,
    updateBrandProfile,
    inviteMember,
    updateMember,
  } = useWorkspace();

  const [tab, setTab] = useState<"connections" | "brand" | "members" | "plan">(
    "connections"
  );
  const [brandForm, setBrandForm] = useState<BrandProfile>(brand);
  const [servicesInput, setServicesInput] = useState(
    (brand.services ?? []).join(", ")
  );

  useEffect(() => {
    const t = window.setTimeout(() => {
      setBrandForm(brand);
      setServicesInput((brand.services ?? []).join(", "));
    }, 0);
    return () => window.clearTimeout(t);
  }, [brand]);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [disconnectTarget, setDisconnectTarget] =
    useState<IntegrationRecord | null>(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [isSavingBrand, setIsSavingBrand] = useState(false);
  const [isEditingBrand, setIsEditingBrand] = useState(false);
  const [brandLogoUrl, setBrandLogoUrl] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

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
      const parsedServices = servicesInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await updateBrandProfile({ ...brandForm, services: parsedServices });
      setIsEditingBrand(false);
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

  const userInitials = (user?.name ?? "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      <ToastBanner
        message={errorToast}
        tone="error"
        onDismiss={() => setErrorToast(null)}
      />

      {/* Responsive Account & Workspace Profile Summary */}
      <Card className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full bg-forest text-white font-bold text-base flex items-center justify-center shrink-0">
              {userInitials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-forest truncate">
                  {user?.name ?? "Workspace Member"}
                </h2>
                <StatusBadge
                  label={
                    user?.email_verified
                      ? "Email verified"
                      : "Email unverified"
                  }
                  tone={user?.email_verified ? "success" : "warning"}
                />
              </div>
              <p className="text-xs sm:text-sm text-slate-copy truncate">
                {user?.email ?? ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <span className="text-xs font-semibold px-3 py-1.5 rounded-[10px] bg-soft-green border border-light-green text-forest capitalize">
              {activeWorkspace.name} · {role}
            </span>
            <span className="text-xs font-medium px-3 py-1.5 rounded-[10px] border border-border-subtle text-slate-copy capitalize">
              Plan: {activeWorkspace.plan}
            </span>
          </div>
        </div>
      </Card>

      {/* Responsive Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-border-subtle pb-3 overflow-x-auto">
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
              if (t.id === "brand") {
                setBrandForm(brand);
                setServicesInput((brand.services ?? []).join(", "));
              }
              setTab(t.id);
            }}
            className={`px-4 py-2 rounded-[10px] text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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
              <strong>Zero client-side secrets:</strong> AI provider keys and
              social OAuth tokens are stored exclusively in the encrypted backend
              vault and never exposed to the browser.
            </p>
          </Card>

          {integrations.length === 0 ? (
            <Card className="p-6 sm:p-8 text-center space-y-2">
              <Plug className="w-6 h-6 text-muted-copy mx-auto" />
              <p className="text-sm font-semibold text-forest">
                No integrations configured yet
              </p>
              <p className="text-xs text-slate-copy max-w-md mx-auto">
                Social and analytics providers will appear here as soon as OAuth
                credentials are enabled on the backend.
              </p>
            </Card>
          ) : (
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
                      ) : item.status === "action_required" ? (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={connectingId === item.id}
                            loadingText="Refreshing..."
                            onClick={async () => {
                              setErrorToast(null);
                              setConnectingId(item.id);
                              try {
                                await refreshIntegration(item.id);
                                setToast(`Refreshed ${item.display_name} token.`);
                              } catch (err) {
                                setErrorToast(
                                  err instanceof Error
                                    ? err.message
                                    : "Unable to refresh integration."
                                );
                              } finally {
                                setConnectingId(null);
                              }
                            }}
                          >
                            Refresh token
                          </Button>
                          <Button
                            size="sm"
                            loading={connectingId === item.id}
                            loadingText="Connecting..."
                            onClick={() => handleOAuthConnect(item)}
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            Reconnect OAuth
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          loading={connectingId === item.id}
                          loadingText="Connecting..."
                          onClick={() => handleOAuthConnect(item)}
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          Connect
                        </Button>
                      )}
                    </div>
                  )
                )}
              </Card>
            ))}
            </div>
          )}
        </div>
      )}

      {tab === "brand" && (
        <Card className="p-4 sm:p-6 w-full max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div className="flex items-center gap-3">
              {(brandLogoUrl || brand.logo_url) ? (
                <div className="w-12 h-12 rounded-[12px] border border-border-subtle bg-white overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={brandLogoUrl || brand.logo_url || ""}
                    alt={`${brandForm.company_name ?? activeWorkspace.name} logo`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-[12px] bg-[#112A22] text-[#D4F358] border border-[#D4F358]/35 flex items-center justify-center shrink-0 text-base font-bold tracking-wide">
                  {(brandForm.company_name || activeWorkspace.name || "WS")
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}
              <div>
                <h2 className="text-base font-semibold text-forest">
                  {brandForm.company_name ?? activeWorkspace.name} Brand Profile
                </h2>
                <p className="text-xs text-muted-copy">
                  Configure voice, audience, and guidelines used for AI drafts
                </p>
              </div>
            </div>
            {canManageSettings && !isEditingBrand && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsEditingBrand(true)}
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit profile
              </Button>
            )}
          </div>

          {!isEditingBrand ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
                    Company name
                  </p>
                  <p className="text-sm font-semibold text-forest mt-1">
                    {brand.company_name || activeWorkspace.name}
                  </p>
                </div>
                <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
                    Workspace timezone
                  </p>
                  <p className="text-sm font-semibold text-forest mt-1">
                    {brand.timezone || activeWorkspace.timezone}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
                  Website URL
                </p>
                <p className="text-sm text-forest mt-1 break-all">
                  {brand.website || "Not set"}
                </p>
              </div>

              <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy mb-1.5">
                  Services & offerings
                </p>
                {brand.services && brand.services.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {brand.services.map((srv, i) => (
                      <span
                        key={`${srv}-${i}`}
                        className="px-2.5 py-1 rounded-full bg-surface border border-border-subtle text-xs font-medium text-forest"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-copy">Not set</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
                    Target audience
                  </p>
                  <p className="text-sm text-forest mt-1 whitespace-pre-line">
                    {brand.audience || "Not set"}
                  </p>
                </div>
                <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
                    Voice & tone
                  </p>
                  <p className="text-sm text-forest mt-1 whitespace-pre-line">
                    {brand.tone || "Not set"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
                    Default call-to-action
                  </p>
                  <p className="text-sm text-forest mt-1">
                    {brand.default_cta || "Not set"}
                  </p>
                </div>
                <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
                    Brand guidelines
                  </p>
                  <p className="text-sm text-forest mt-1 whitespace-pre-line">
                    {brand.brand_guidelines || "Not set"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
          <form onSubmit={handleSaveBrand} className="space-y-4">
            {canManageSettings && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60">
                <div>
                  <p className="text-xs font-semibold text-forest">Brand Logo</p>
                  <p className="text-[11px] text-muted-copy">
                    PNG, JPG or WebP — uploaded to cloud storage
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] border border-border-subtle bg-surface hover:border-forest text-xs font-medium text-forest cursor-pointer transition-colors">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{isUploadingLogo ? "Uploading..." : "Upload logo"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={isUploadingLogo}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setErrorToast(null);
                      setIsUploadingLogo(true);
                      try {
                        const uploaded = await uploadMediaFile(file, file.name);
                        setBrandLogoUrl(uploaded.url);
                        setBrandForm((prev) => ({
                          ...prev,
                          logo_asset_id: uploaded.id,
                        }));
                        setToast("Brand logo uploaded. Click Save brand profile to apply.");
                      } catch (err) {
                        setErrorToast(
                          err instanceof Error
                            ? err.message
                            : "Unable to upload brand logo."
                        );
                      } finally {
                        setIsUploadingLogo(false);
                      }
                    }}
                  />
                </label>
              </div>
            )}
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
              <label htmlFor="bp-website" className="block text-xs font-medium text-forest mb-1">
                Website URL
              </label>
              <input
                id="bp-website"
                type="url"
                disabled={!canManageSettings}
                placeholder="https://yourcompany.com"
                value={brandForm.website ?? ""}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, website: e.target.value })
                }
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>

            <div>
              <label htmlFor="bp-services" className="block text-xs font-medium text-forest mb-1">
                Services &amp; offerings (comma-separated)
              </label>
              <input
                id="bp-services"
                type="text"
                disabled={!canManageSettings}
                placeholder="e.g. Conversational AI, Cloud DevOps, AI Search"
                value={servicesInput}
                onChange={(e) => setServicesInput(e.target.value)}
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
                placeholder="e.g. Young runners and fitness enthusiasts aged 18–35 in metro cities"
                value={brandForm.audience ?? ""}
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
                placeholder="e.g. Professional, friendly, practical, and benefit-focused"
                value={brandForm.tone ?? ""}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, tone: e.target.value })
                }
                className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
              {canManageSettings && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    "Professional",
                    "Friendly & Warm",
                    "Bold & Direct",
                    "Educational",
                    "Luxury & Premium",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        const current = (brandForm.tone ?? "").trim();
                        if (current.toLowerCase().includes(preset.toLowerCase())) return;
                        setBrandForm({
                          ...brandForm,
                          tone: current ? `${current}, ${preset}` : preset,
                        });
                      }}
                      className="px-2.5 py-1 rounded-full bg-offwhite hover:bg-soft-green border border-border-subtle text-[11px] font-medium text-forest cursor-pointer transition-colors"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="bp-cta" className="block text-xs font-medium text-forest mb-1">
                Default CTA
              </label>
              <input
                id="bp-cta"
                type="text"
                disabled={!canManageSettings}
                placeholder="e.g. Shop Now / Book a Discovery Call"
                value={brandForm.default_cta ?? ""}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, default_cta: e.target.value })
                }
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
              {canManageSettings && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {["Shop Now", "Book a Demo", "Get 20% Off", "Learn More"].map(
                    (ctaPreset) => (
                      <button
                        key={ctaPreset}
                        type="button"
                        onClick={() =>
                          setBrandForm({ ...brandForm, default_cta: ctaPreset })
                        }
                        className="px-2.5 py-1 rounded-full bg-offwhite hover:bg-soft-green border border-border-subtle text-[11px] font-medium text-forest cursor-pointer transition-colors"
                      >
                        {ctaPreset}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="bp-guidelines" className="block text-xs font-medium text-forest mb-1">
                Brand guidelines
              </label>
              <textarea
                id="bp-guidelines"
                rows={3}
                disabled={!canManageSettings}
                placeholder="Messaging rules, prohibited claims, or formatting standards..."
                value={brandForm.brand_guidelines ?? ""}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, brand_guidelines: e.target.value })
                }
                className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>

            {canManageSettings && (
              <div className="flex flex-wrap items-center gap-2">
                <Button type="submit" loading={isSavingBrand} loadingText="Saving...">
                  <Save className="w-4 h-4" />
                  Save brand profile
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isSavingBrand}
                  onClick={() => {
                    setBrandForm(brand);
                    setServicesInput((brand.services ?? []).join(", "));
                    setIsEditingBrand(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            )}
          </form>
          )}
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
                  className="p-3.5 rounded-[10px] border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3"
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
        <Card className="p-4 sm:p-6 w-full max-w-3xl space-y-5">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div>
              <h2 className="text-lg font-semibold text-forest capitalize">
                {activeWorkspace.name} · {activeWorkspace.plan} Plan
              </h2>
              <p className="text-xs text-slate-copy mt-0.5">
                Live workspace usage across connected modules
              </p>
            </div>
            <StatusBadge label="Active" tone="success" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="p-4 rounded-[10px] border border-border-subtle bg-offwhite/50 flex items-center justify-between">
              <span className="text-slate-copy">Total Content Drafts</span>
              <span className="font-semibold text-forest">
                {contentItems.length}
              </span>
            </div>
            <div className="p-4 rounded-[10px] border border-border-subtle bg-offwhite/50 flex items-center justify-between">
              <span className="text-slate-copy">AI Generated Drafts</span>
              <span className="font-semibold text-forest">
                {contentItems.filter((c) => c.ai_generated).length}
              </span>
            </div>
            <div className="p-4 rounded-[10px] border border-border-subtle bg-offwhite/50 flex items-center justify-between">
              <span className="text-slate-copy">Market Research Reports</span>
              <span className="font-semibold text-forest">
                {researchReports.length}
              </span>
            </div>
            <div className="p-4 rounded-[10px] border border-border-subtle bg-offwhite/50 flex items-center justify-between">
              <span className="text-slate-copy">Workspace Team Members</span>
              <span className="font-semibold text-forest">
                {members.length}
              </span>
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
