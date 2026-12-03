"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, ClipboardCheck, Plus } from "lucide-react";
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
import type { LeadStage } from "@/lib/api-types";

const pad2 = (n: number) => String(n).padStart(2, "0");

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

  const [drawer, setDrawer] = useState<
    null | "pipeline" | "detail" | "outreach" | "followups" | "create"
  >(null);
  const [selectedId, setSelectedId] = useState<string>(leads[0]?.id ?? "");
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

  const selectedLead = leads.find((l) => l.id === selectedId) ?? leads[0];

  const qualifiedCount = leads.filter(
    (l) => l.status === "qualified" || l.status === "proposal" || l.status === "won"
  ).length;
  const followUpsDue = leads.filter((l) => l.overdue).length;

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
      setDrawer(null);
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
      setDrawer(null);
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
      setDrawer(null);
      setToast(`Outreach draft approved for ${selectedLead.contact_name}.`);
    }, 400);
  };

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Active leads"
          value={pad2(leads.length)}
          onClick={() => setDrawer("pipeline")}
        />
        <KpiCard
          label="Qualified"
          value={pad2(qualifiedCount)}
          onClick={() => setDrawer("pipeline")}
        />
        <KpiCard
          label="Follow-ups due"
          value={pad2(followUpsDue)}
          onClick={() => setDrawer("followups")}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="Pipeline"
          lines={[
            "new → researched → contact_drafted → contacted",
            "replied → qualified → proposal → won / lost",
            `${leads.length} active prospects in workspace`,
          ]}
          actionLabel="Pipeline"
          onAction={() => setDrawer("pipeline")}
        />

        <ActionCard
          title="Lead details"
          lines={[
            selectedLead
              ? `${selectedLead.contact_name} · ${selectedLead.company}`
              : "Company, website and industry",
            `Source: ${selectedLead?.source ?? "Verified inbound"}`,
            `Owner: ${selectedLead?.owner_name ?? "Workspace team"} · Stage: ${selectedLead?.status ?? "qualified"}`,
          ]}
          actionLabel="Open lead"
          onAction={() => setDrawer("detail")}
        />

        <ActionCard
          title="Outreach drafts"
          lines={[
            "Personalised draft based on evidence",
            "Review facts and tone before sending",
            "No automatic bulk messaging",
          ]}
          actionLabel="Draft message"
          onAction={() => setDrawer("outreach")}
        />

        <ActionCard
          title="Follow-up queue"
          lines={[
            "Due date and assigned owner",
            "Last contact and next action",
            "Mark complete with notes",
          ]}
          actionLabel="Follow-ups"
          onAction={() => setDrawer("followups")}
        />
      </section>

      <SlideDrawer
        open={drawer === "pipeline"}
        title="Active pipeline"
        subtitle="GET /api/v1/leads · Select a prospect or add a new lead"
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3">
          {canEdit && (
            <Button
              size="sm"
              className="w-full"
              onClick={() => setDrawer("create")}
            >
              <Plus className="w-4 h-4" />
              Add new lead
            </Button>
          )}
          <div className="space-y-2.5">
            {leads.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => {
                  setSelectedId(lead.id);
                  setDrawer("detail");
                }}
                className={`w-full text-left p-4 rounded-[12px] border cursor-pointer transition-colors ${
                  lead.id === selectedLead?.id
                    ? "bg-soft-green border-light-green"
                    : "border-border-subtle hover:bg-offwhite"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-forest">
                    {lead.contact_name} · {lead.company}
                  </span>
                  <StatusBadge
                    label={lead.status}
                    tone={lead.status === "won" ? "success" : "neutral"}
                  />
                </div>
                <p className="text-xs text-slate-copy mt-1">
                  {lead.role_title} · Owner: {lead.owner_name}
                </p>
                {lead.overdue && (
                  <p className="text-xs font-semibold text-[#9E2A2B] mt-1 inline-flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Follow-up overdue ({lead.next_follow_up_at})
                  </p>
                )}
              </button>
            ))}
          </div>
        </div>
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "create"}
        title="Add new lead"
        subtitle="POST /api/v1/leads"
        onClose={() => setDrawer(null)}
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

      <SlideDrawer
        open={drawer === "detail"}
        title={selectedLead?.contact_name ?? "Lead details"}
        subtitle={
          selectedLead ? `${selectedLead.role_title} at ${selectedLead.company}` : ""
        }
        onClose={() => setDrawer(null)}
      >
        {selectedLead && (
          <div className="space-y-4">
            <div>
              <label htmlFor="lead-stage-sel" className="block text-xs font-medium text-forest mb-1">
                Pipeline stage
              </label>
              <select
                id="lead-stage-sel"
                disabled={isUpdatingStage || !canEdit}
                value={selectedLead.status}
                onChange={(e) => {
                  const nextStage = e.target.value as LeadStage;
                  setIsUpdatingStage(true);
                  window.setTimeout(async () => {
                    await updateLeadStage(selectedLead.id, nextStage);
                    setIsUpdatingStage(false);
                    setDrawer(null);
                    setToast(`Updated ${selectedLead.contact_name} stage → ${nextStage}.`);
                  }, 350);
                }}
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm font-medium text-forest disabled:opacity-60"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              {isUpdatingStage && (
                <p className="text-xs text-slate-copy mt-1">Saving stage...</p>
              )}
            </div>

            <div className="p-4 rounded-[12px] bg-offwhite space-y-2.5 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-copy uppercase">Source</div>
                <p className="text-forest">{selectedLead.source}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-copy uppercase">Verified need</div>
                <p className="text-forest">{selectedLead.verified_need}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-copy uppercase">Fit rationale</div>
                <p className="text-slate-copy">{selectedLead.fit_rationale}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-border-subtle space-y-2">
              <div className="text-xs font-semibold text-slate-copy uppercase">
                Activity timeline
              </div>
              {selectedLead.activities.map((n) => (
                <div key={n.id} className="text-xs flex justify-between gap-2 py-1">
                  <span className="text-forest">{n.notes}</span>
                  <span className="text-muted-copy shrink-0">{n.occurred_at}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "outreach"}
        title="Outreach draft"
        subtitle="POST /api/v1/leads/{id}/draft-outreach · Human review required"
        onClose={() => setDrawer(null)}
      >
        {selectedLead && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">
                {selectedLead.contact_name} ({selectedLead.company})
              </span>
              <StatusBadge
                label={selectedLead.outreach_approved ? "approved" : "draft"}
                tone={selectedLead.outreach_approved ? "success" : "warning"}
              />
            </div>
            <div className="p-4 rounded-[12px] bg-offwhite border border-border-subtle text-sm text-forest leading-relaxed">
              {selectedLead.outreach_draft}
            </div>
            {canApproveOrPublish && !selectedLead.outreach_approved && (
              <Button className="w-full" onClick={() => setConfirmOutreachOpen(true)}>
                <CheckCircle2 className="w-4 h-4" />
                Approve outreach draft
              </Button>
            )}
          </div>
        )}
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "followups"}
        title="Follow-up queue"
        subtitle="POST /api/v1/leads/{id}/mark-follow-up-complete"
        onClose={() => setDrawer(null)}
      >
        {selectedLead && (
          <form onSubmit={handleCompleteFollowUp} className="space-y-4">
            <div>
              <label htmlFor="fu-lead" className="block text-xs font-medium text-forest mb-1">
                Prospect
              </label>
              <select
                id="fu-lead"
                value={selectedLead.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              >
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.contact_name} ({l.company}) — Due {l.next_follow_up_at ?? "TBD"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fu-note" className="block text-xs font-medium text-forest mb-1">
                Completion notes
              </label>
              <textarea
                id="fu-note"
                rows={3}
                required
                disabled={!canEdit}
                placeholder="Summarize outcome and next step..."
                value={followUpNote}
                onChange={(e) => setFollowUpNote(e.target.value)}
                className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            {canEdit && (
              <Button
                type="submit"
                className="w-full"
                loading={isSavingFollowUp}
                loadingText="Recording..."
              >
                <ClipboardCheck className="w-4 h-4" />
                Mark follow-up complete
              </Button>
            )}
          </form>
        )}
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
