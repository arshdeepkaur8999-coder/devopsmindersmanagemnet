"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Columns3,
  Globe,
  List,
  Mail,
  Plus,
  Tag,
} from "lucide-react";
import {
  Button,
  Card,
  ConfirmModal,
  SlideDrawer,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { LeadStage } from "@/lib/api-types";

const STAGES: LeadStage[] = [
  "new",
  "researched",
  "contact_drafted",
  "contacted",
  "replied",
  "qualified",
  "proposal",
  "won",
  "lost",
];

function formatDateTime(raw?: string | null) {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function LeadsCrmPage() {
  const {
    leads,
    members,
    canEdit,
    canApproveOrPublish,
    createLead,
    updateLeadStage,
    completeLeadFollowUp,
    generateLeadOutreach,
    approveLeadOutreach,
  } = useWorkspace();

  const [stageFilter, setStageFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(leads[0]?.id ?? "");
  const [createOpen, setCreateOpen] = useState(false);

  const [followUpNote, setFollowUpNote] = useState("");
  const [isSavingFollowUp, setIsSavingFollowUp] = useState(false);
  const [isUpdatingStage, setIsUpdatingStage] = useState(false);
  const [confirmOutreachOpen, setConfirmOutreachOpen] = useState(false);
  const [isDraftingOutreach, setIsDraftingOutreach] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  const [newContact, setNewContact] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newWebsite, setNewWebsite] = useState("");
  const [newIndustry, setNewIndustry] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const filteredLeads = leads.filter((l) => {
    const okStage = stageFilter === "all" || l.status === stageFilter;
    const q = searchQuery.trim().toLowerCase();
    const okSearch =
      !q ||
      (l.contact_name ?? "").toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q) ||
      (l.industry ?? "").toLowerCase().includes(q);
    return okStage && okSearch;
  });
  const selectedLead =
    leads.find((l) => l.id === selectedId) ?? filteredLeads[0] ?? leads[0];

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.trim() || !newCompany.trim() || isCreating) return;
    setErrorToast(null);
    setCreateError(null);
    setIsCreating(true);
    try {
      await createLead({
        contact_name: newContact.trim(),
        company: newCompany.trim(),
        email: newEmail.trim() || undefined,
        website: newWebsite.trim() || undefined,
        industry: newIndustry.trim() || undefined,
        source: "manual",
      });
      setNewContact("");
      setNewCompany("");
      setNewEmail("");
      setNewWebsite("");
      setNewIndustry("");
      setCreateOpen(false);
      setToast("Added new prospect to workspace CRM.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to add lead.";
      setCreateError(msg);
      setErrorToast(msg);
    } finally {
      setIsCreating(false);
    }
  };

  const handleCompleteFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !followUpNote.trim() || isSavingFollowUp) return;
    setErrorToast(null);
    setIsSavingFollowUp(true);
    try {
      await completeLeadFollowUp(selectedLead.id, followUpNote.trim());
      setFollowUpNote("");
      setToast(`Recorded follow-up notes for ${selectedLead.contact_name}.`);
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to record follow-up."
      );
    } finally {
      setIsSavingFollowUp(false);
    }
  };

  const handleApproveOutreach = async () => {
    if (!selectedLead || isApproving) return;
    setErrorToast(null);
    setIsApproving(true);
    try {
      await approveLeadOutreach(selectedLead.id);
      setConfirmOutreachOpen(false);
      setToast(`Outreach draft approved for ${selectedLead.contact_name}.`);
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to approve outreach."
      );
    } finally {
      setIsApproving(false);
    }
  };

  return (
    <div className="space-y-5">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      <ToastBanner
        message={errorToast}
        tone="error"
        onDismiss={() => setErrorToast(null)}
      />

      {/* Filter & Add Lead Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            aria-label="Search leads"
            type="search"
            placeholder="Search name, company, industry..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest w-56 sm:w-64"
          />
          <select
            aria-label="Filter leads by stage"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
          >
            <option value="all">All stages ({leads.length})</option>
            {STAGES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden lg:inline-flex rounded-[9px] border border-border-subtle bg-offwhite p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer transition-colors ${
                viewMode === "table"
                  ? "bg-surface text-forest shadow-2xs"
                  : "text-slate-copy hover:text-forest"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer transition-colors ${
                viewMode === "kanban"
                  ? "bg-surface text-forest shadow-2xs"
                  : "text-slate-copy hover:text-forest"
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              Kanban
            </button>
          </div>
          {canEdit && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" />
              Add lead
            </Button>
          )}
        </div>
      </div>

      {/* Desktop Kanban Board (when Kanban selected on lg+) */}
      {viewMode === "kanban" && (
        <div className="hidden lg:grid grid-cols-5 gap-3">
          {[
            { key: "new", label: "New / Researched", stages: ["new", "researched"] },
            { key: "contacted", label: "Contacted", stages: ["contact_drafted", "contacted", "replied"] },
            { key: "qualified", label: "Qualified", stages: ["qualified"] },
            { key: "proposal", label: "Proposal", stages: ["proposal"] },
            { key: "won", label: "Won", stages: ["won"] },
          ].map((col) => {
            const colLeads = filteredLeads.filter((l) =>
              col.stages.includes(l.status)
            );
            return (
              <Card key={col.key} className="p-3 bg-offwhite/50 space-y-2.5 min-h-[260px]">
                <div className="flex items-center justify-between px-1 pb-2 border-b border-border-subtle">
                  <span className="text-xs font-bold text-forest">{col.label}</span>
                  <span className="px-2 py-0.5 rounded-full bg-surface border border-border-subtle text-[11px] font-semibold text-forest">
                    {colLeads.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {colLeads.map((lead) => {
                    const isSel = lead.id === selectedLead?.id;
                    return (
                      <button
                        key={lead.id}
                        type="button"
                        onClick={() => setSelectedId(lead.id)}
                        className={`w-full text-left p-3 rounded-[10px] border transition-all cursor-pointer ${
                          isSel
                            ? "bg-soft-green border-light-green shadow-xs"
                            : "bg-surface border-border-subtle hover:border-forest"
                        }`}
                      >
                        <p className="text-xs font-bold text-forest truncate">
                          {lead.contact_name || lead.company}
                        </p>
                        <p className="text-[11px] text-slate-copy truncate mt-0.5">
                          {lead.company}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-1">
                          <StatusBadge
                            label={lead.status}
                            tone={lead.status === "won" ? "success" : "neutral"}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Direct Pipeline Table + Lead Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 overflow-hidden min-w-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b border-border-subtle bg-offwhite/70 text-xs font-semibold text-slate-copy">
                  <th className="py-3 px-4">Prospect</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Follow-up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-sm">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-10 px-4 text-center text-xs text-muted-copy"
                    >
                      No leads match your current filter. Click{" "}
                      <strong className="text-forest">Add lead</strong> to create one.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => {
                    const active = lead.id === selectedLead?.id;
                    const resolvedOwner =
                      lead.owner_name ??
                      members.find((m) => m.user_id === lead.owner_id)?.name ??
                      "Unassigned";
                    return (
                      <tr
                        key={lead.id}
                        onClick={() => setSelectedId(lead.id)}
                        className={`cursor-pointer transition-colors ${
                          active ? "bg-soft-green" : "hover:bg-offwhite/60"
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-forest">
                            {lead.contact_name || lead.company}
                          </div>
                          <div className="text-xs text-slate-copy">
                            {lead.role_title
                              ? `${lead.role_title} · ${lead.company}`
                              : lead.company}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge
                            label={lead.status}
                            tone={lead.status === "won" ? "success" : "neutral"}
                          />
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-copy">
                          {resolvedOwner}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {lead.overdue ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#9E2A2B]">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Overdue ({formatDateTime(lead.next_follow_up_at)})
                            </span>
                          ) : (
                            <span className="text-slate-copy">
                              {formatDateTime(lead.next_follow_up_at)}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right: Selected Lead Detail, Outreach Draft & Follow-Up */}
        <Card className="lg:col-span-5 p-5 sm:p-6 space-y-5 min-w-0">
          {selectedLead ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-subtle">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#112A22] text-[#D4F358] text-xs font-bold flex items-center justify-center shrink-0">
                    {(selectedLead.contact_name || selectedLead.company || "L")
                      .split(/\s+/)
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-bold text-forest truncate">
                      {selectedLead.contact_name || selectedLead.company}
                    </h2>
                    <p className="text-xs text-slate-copy truncate">
                      {selectedLead.role_title
                        ? `${selectedLead.role_title} at ${selectedLead.company}`
                        : selectedLead.company}
                    </p>
                  </div>
                </div>
                <select
                  aria-label="Lead stage"
                  disabled={isUpdatingStage || !canEdit}
                  value={selectedLead.status}
                  onChange={async (e) => {
                    const nextStage = e.target.value as LeadStage;
                    setErrorToast(null);
                    setIsUpdatingStage(true);
                    try {
                      await updateLeadStage(selectedLead.id, nextStage);
                      setToast(
                        `Updated ${selectedLead.contact_name} stage → ${nextStage}.`
                      );
                    } catch (err) {
                      setErrorToast(
                        err instanceof Error
                          ? err.message
                          : "Unable to update lead stage."
                      );
                    } finally {
                      setIsUpdatingStage(false);
                    }
                  }}
                  className="min-h-[36px] px-3 rounded-full border border-border-subtle bg-offwhite text-xs font-semibold text-forest capitalize"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Stage Progress Indicator */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-muted-copy">
                  <span>Pipeline Progress</span>
                  <span className="capitalize font-semibold text-forest">
                    {selectedLead.status.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {["new", "contacted", "qualified", "proposal", "won"].map((step, i) => {
                    const stageOrder = ["new", "researched", "contact_drafted", "contacted", "replied", "qualified", "proposal", "won"];
                    const currentIdx = stageOrder.indexOf(selectedLead.status);
                    const stepThresholds = [0, 3, 5, 6, 7];
                    const active = selectedLead.status !== "lost" && currentIdx >= stepThresholds[i];
                    return (
                      <div
                        key={step}
                        title={step}
                        className={`h-1.5 rounded-full transition-colors ${
                          selectedLead.status === "lost"
                            ? "bg-[#F4C2C2]"
                            : active
                              ? "bg-[#112A22]"
                              : "bg-offwhite border border-border-subtle"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Structured 2x2 Contact & Company Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/60 flex items-start gap-2.5 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-forest/70 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted-copy">
                      Email
                    </p>
                    {selectedLead.email ? (
                      <a
                        href={`mailto:${selectedLead.email}`}
                        className="font-medium text-forest hover:underline truncate block"
                      >
                        {selectedLead.email}
                      </a>
                    ) : (
                      <span className="text-muted-copy">Not provided</span>
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/60 flex items-start gap-2.5 min-w-0">
                  <Globe className="w-3.5 h-3.5 text-forest/70 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted-copy">
                      Website
                    </p>
                    {selectedLead.website ? (
                      <a
                        href={selectedLead.website}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-forest hover:underline truncate block"
                      >
                        {selectedLead.website}
                      </a>
                    ) : (
                      <span className="text-muted-copy">Not provided</span>
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/60 flex items-start gap-2.5 min-w-0">
                  <Building2 className="w-3.5 h-3.5 text-forest/70 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted-copy">
                      Industry
                    </p>
                    <p className="font-medium text-forest truncate">
                      {selectedLead.industry || "Not specified"}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/60 flex items-start gap-2.5 min-w-0">
                  <Tag className="w-3.5 h-3.5 text-forest/70 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted-copy">
                      Source
                    </p>
                    <p className="font-medium text-forest capitalize truncate">
                      {selectedLead.source ?? "manual"}
                    </p>
                  </div>
                </div>
              </div>

              {(selectedLead.verified_need || selectedLead.fit_rationale) && (
                <div className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/40 space-y-1.5 text-xs">
                  {selectedLead.verified_need && (
                    <div>
                      <span className="font-semibold text-forest">Verified need: </span>
                      <span className="text-slate-copy">{selectedLead.verified_need}</span>
                    </div>
                  )}
                  {selectedLead.fit_rationale && (
                    <div>
                      <span className="font-semibold text-forest">Fit rationale: </span>
                      <span className="text-slate-copy">{selectedLead.fit_rationale}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Outreach Draft */}
              <div className="p-4 rounded-[12px] bg-offwhite border border-border-subtle space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-forest">
                    Outreach draft
                  </span>
                  <StatusBadge
                    label={selectedLead.outreach_approved ? "approved" : "draft"}
                    tone={selectedLead.outreach_approved ? "success" : "warning"}
                  />
                </div>
                <p className="text-xs text-forest leading-relaxed whitespace-pre-line">
                  {selectedLead.outreach_draft || "No outreach draft generated yet."}
                </p>
                <div className="flex flex-wrap gap-2">
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={isDraftingOutreach}
                      loadingText="Drafting..."
                      onClick={async () => {
                        setErrorToast(null);
                        setIsDraftingOutreach(true);
                        try {
                          await generateLeadOutreach(selectedLead.id);
                          setToast(`Generated AI outreach draft for ${selectedLead.contact_name}.`);
                        } catch (err) {
                          setErrorToast(
                            err instanceof Error
                              ? err.message
                              : "Unable to generate outreach draft."
                          );
                        } finally {
                          setIsDraftingOutreach(false);
                        }
                      }}
                    >
                      Generate AI draft
                    </Button>
                  )}
                  {canApproveOrPublish &&
                    selectedLead.outreach_draft &&
                    !selectedLead.outreach_approved && (
                      <Button
                        size="sm"
                        onClick={() => setConfirmOutreachOpen(true)}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve outreach
                      </Button>
                    )}
                </div>
              </div>

              {/* Follow-up Completion */}
              {canEdit && (
                <form
                  onSubmit={handleCompleteFollowUp}
                  className="pt-3 border-t border-border-subtle space-y-2.5"
                >
                  <label
                    htmlFor="fu-note"
                    className="block text-xs font-semibold text-forest"
                  >
                    Log follow-up completion
                  </label>
                  <textarea
                    id="fu-note"
                    rows={2}
                    required
                    placeholder="Summarize outcome and next step..."
                    value={followUpNote}
                    onChange={(e) => setFollowUpNote(e.target.value)}
                    className="w-full p-2.5 rounded-[10px] border border-border-subtle text-xs text-forest"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="secondary"
                    loading={isSavingFollowUp}
                    loadingText="Recording..."
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    Mark complete
                  </Button>
                </form>
              )}

              {/* Activity Timeline */}
              <div className="pt-3 border-t border-border-subtle space-y-1.5">
                <div className="text-xs font-semibold text-slate-copy uppercase">
                  Activity timeline
                </div>
                {(selectedLead.activities ?? []).length === 0 ? (
                  <p className="text-xs text-muted-copy">
                    No activity recorded for this lead yet.
                  </p>
                ) : (
                  (selectedLead.activities ?? []).map((a) => (
                    <div
                      key={a.id}
                      className="text-xs flex justify-between gap-2 py-1"
                    >
                      <span className="text-forest">{a.notes}</span>
                      <span className="text-muted-copy shrink-0">
                        {a.occurred_at}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-copy">Select a lead to inspect details.</p>
          )}
        </Card>
      </div>

      <SlideDrawer
        open={createOpen}
        title="Add new lead"
        subtitle="Add a prospect to your workspace CRM"
        onClose={() => {
          setCreateOpen(false);
          setCreateError(null);
        }}
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          {createError && (
            <div className="p-3 rounded-[10px] bg-[#FDECEC] border border-[#F4C2C2] text-xs font-medium text-[#9E2A2B]">
              {createError}
            </div>
          )}
          <div>
            <label htmlFor="nl-name" className="block text-sm font-medium text-forest mb-1">
              Contact name
            </label>
            <input
              id="nl-name"
              type="text"
              required
              placeholder="e.g. Rohan Mehta"
              value={newContact}
              onChange={(e) => setNewContact(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label htmlFor="nl-company" className="block text-sm font-medium text-forest mb-1">
              Company
            </label>
            <input
              id="nl-company"
              type="text"
              required
              placeholder="e.g. Acme EdTech"
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label htmlFor="nl-email" className="block text-sm font-medium text-forest mb-1">
              Work email
            </label>
            <input
              id="nl-email"
              type="email"
              placeholder="e.g. contact@company.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label htmlFor="nl-website" className="block text-sm font-medium text-forest mb-1">
              Company website
            </label>
            <input
              id="nl-website"
              type="url"
              placeholder="https://company.com"
              value={newWebsite}
              onChange={(e) => setNewWebsite(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label htmlFor="nl-ind" className="block text-sm font-medium text-forest mb-1">
              Industry
            </label>
            <input
              id="nl-ind"
              type="text"
              placeholder="e.g. Education Technology"
              value={newIndustry}
              onChange={(e) => setNewIndustry(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <Button type="submit" className="w-full" loading={isCreating} loadingText="Creating...">
            Create lead
          </Button>
        </form>
      </SlideDrawer>

      <ConfirmModal
        open={confirmOutreachOpen}
        loading={isApproving}
        title="Approve outreach draft?"
        description={`Confirm that the message to ${selectedLead?.contact_name} uses verified facts only.`}
        confirmLabel="Approve draft"
        onConfirm={handleApproveOutreach}
        onCancel={() => setConfirmOutreachOpen(false)}
      />
    </div>
  );
}
