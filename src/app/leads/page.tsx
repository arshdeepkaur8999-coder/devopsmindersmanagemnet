"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, ClipboardCheck, Plus } from "lucide-react";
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

export default function LeadsCrmPage() {
  const {
    leads,
    canEdit,
    canApproveOrPublish,
    createLead,
    updateLeadStage,
    completeLeadFollowUp,
    approveLeadOutreach,
  } = useWorkspace();

  const [stageFilter, setStageFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(leads[0]?.id ?? "");
  const [createOpen, setCreateOpen] = useState(false);

  const [followUpNote, setFollowUpNote] = useState("");
  const [isSavingFollowUp, setIsSavingFollowUp] = useState(false);
  const [isUpdatingStage, setIsUpdatingStage] = useState(false);
  const [confirmOutreachOpen, setConfirmOutreachOpen] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  const [newContact, setNewContact] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newIndustry, setNewIndustry] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const filteredLeads = leads.filter((l) => {
    const okStage = stageFilter === "all" || l.status === stageFilter;
    const q = searchQuery.trim().toLowerCase();
    const okSearch =
      !q ||
      l.contact_name.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q) ||
      (l.industry ?? "").toLowerCase().includes(q);
    return okStage && okSearch;
  });
  const selectedLead =
    leads.find((l) => l.id === selectedId) ?? filteredLeads[0] ?? leads[0];

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.trim() || !newCompany.trim() || isCreating) return;
    setIsCreating(true);
    window.setTimeout(async () => {
      await createLead({
        contact_name: newContact.trim(),
        company: newCompany.trim(),
        role_title: newRole.trim() || "Decision Maker",
        industry: newIndustry.trim() || undefined,
      });
      setNewContact("");
      setNewCompany("");
      setNewRole("");
      setNewIndustry("");
      setIsCreating(false);
      setCreateOpen(false);
      setToast("Added new prospect to workspace CRM.");
    }, 350);
  };

  const handleCompleteFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !followUpNote.trim() || isSavingFollowUp) return;
    setIsSavingFollowUp(true);
    window.setTimeout(async () => {
      await completeLeadFollowUp(selectedLead.id, followUpNote.trim());
      setFollowUpNote("");
      setIsSavingFollowUp(false);
      setToast(`Recorded follow-up notes for ${selectedLead.contact_name}.`);
    }, 400);
  };

  const handleApproveOutreach = () => {
    if (!selectedLead || isApproving) return;
    setIsApproving(true);
    window.setTimeout(async () => {
      await approveLeadOutreach(selectedLead.id);
      setIsApproving(false);
      setConfirmOutreachOpen(false);
      setToast(`Outreach draft approved for ${selectedLead.contact_name}.`);
    }, 400);
  };

  return (
    <div className="space-y-5">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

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

        {canEdit && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Add lead
          </Button>
        )}
      </div>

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
                {filteredLeads.map((lead) => {
                  const active = lead.id === selectedLead?.id;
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
                          {lead.contact_name}
                        </div>
                        <div className="text-xs text-slate-copy">
                          {lead.role_title} · {lead.company}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge
                          label={lead.status}
                          tone={lead.status === "won" ? "success" : "neutral"}
                        />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-copy">
                        {lead.owner_name}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {lead.overdue ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#9E2A2B]">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Overdue ({lead.next_follow_up_at})
                          </span>
                        ) : (
                          <span className="text-slate-copy">
                            {lead.next_follow_up_at ?? "—"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right: Selected Lead Detail, Outreach Draft & Follow-Up */}
        <Card className="lg:col-span-5 p-5 sm:p-6 space-y-5 min-w-0">
          {selectedLead ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-border-subtle">
                <div>
                  <h2 className="text-lg font-semibold text-forest">
                    {selectedLead.contact_name}
                  </h2>
                  <p className="text-xs text-slate-copy">
                    {selectedLead.role_title} at {selectedLead.company}
                  </p>
                </div>
                <select
                  aria-label="Lead stage"
                  disabled={isUpdatingStage || !canEdit}
                  value={selectedLead.status}
                  onChange={(e) => {
                    const nextStage = e.target.value as LeadStage;
                    setIsUpdatingStage(true);
                    window.setTimeout(async () => {
                      await updateLeadStage(selectedLead.id, nextStage);
                      setIsUpdatingStage(false);
                      setToast(
                        `Updated ${selectedLead.contact_name} stage → ${nextStage}.`
                      );
                    }, 350);
                  }}
                  className="min-h-[36px] px-2.5 rounded-[10px] border border-border-subtle text-xs font-semibold text-forest"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="font-semibold text-slate-copy uppercase">
                    Source:{" "}
                  </span>
                  <span className="text-forest">{selectedLead.source}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-copy uppercase">
                    Verified need:{" "}
                  </span>
                  <span className="text-forest">{selectedLead.verified_need}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-copy uppercase">
                    Fit rationale:{" "}
                  </span>
                  <span className="text-slate-copy">
                    {selectedLead.fit_rationale}
                  </span>
                </div>
              </div>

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
                <p className="text-xs text-forest leading-relaxed">
                  {selectedLead.outreach_draft}
                </p>
                {canApproveOrPublish && !selectedLead.outreach_approved && (
                  <Button
                    size="sm"
                    onClick={() => setConfirmOutreachOpen(true)}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve outreach
                  </Button>
                )}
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
                {selectedLead.activities.map((a) => (
                  <div
                    key={a.id}
                    className="text-xs flex justify-between gap-2 py-1"
                  >
                    <span className="text-forest">{a.notes}</span>
                    <span className="text-muted-copy shrink-0">
                      {a.occurred_at}
                    </span>
                  </div>
                ))}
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
        subtitle="POST /api/v1/leads"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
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
            <label htmlFor="nl-role" className="block text-sm font-medium text-forest mb-1">
              Role / Title
            </label>
            <input
              id="nl-role"
              type="text"
              placeholder="e.g. Head of Operations"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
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
