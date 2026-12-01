"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, ClipboardCheck } from "lucide-react";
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
import type { LeadStage } from "@/lib/types";

const pad2 = (n: number) => String(n).padStart(2, "0");
const STAGES: LeadStage[] = ["New", "Qualified", "Contacted", "Proposal", "Won"];

export default function LeadsCrmPage() {
  const { leads, updateLeadStage, completeLeadFollowUp, approveLeadOutreach } =
    useWorkspace();

  const [drawer, setDrawer] = useState<
    null | "pipeline" | "detail" | "outreach" | "followups"
  >(null);
  const [selectedId, setSelectedId] = useState<string>(leads[0]?.id ?? "");
  const [followUpNote, setFollowUpNote] = useState("");
  const [isSavingFollowUp, setIsSavingFollowUp] = useState(false);
  const [isUpdatingStage, setIsUpdatingStage] = useState(false);
  const [confirmOutreachOpen, setConfirmOutreachOpen] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selectedLead = leads.find((l) => l.id === selectedId) ?? leads[0];

  const qualifiedCount = leads.filter(
    (l) => l.stage === "Qualified" || l.stage === "Proposal" || l.stage === "Won"
  ).length;
  const followUpsDue = leads.filter((l) => l.overdue).length;

  const handleCompleteFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !followUpNote.trim() || isSavingFollowUp) return;
    setIsSavingFollowUp(true);
    window.setTimeout(() => {
      completeLeadFollowUp(selectedLead.id, followUpNote.trim());
      setFollowUpNote("");
      setIsSavingFollowUp(false);
      setDrawer(null);
      setToast(`Recorded follow-up notes for ${selectedLead.name}.`);
    }, 400);
  };

  const handleApproveOutreach = () => {
    if (!selectedLead || isApproving) return;
    setIsApproving(true);
    window.setTimeout(() => {
      approveLeadOutreach(selectedLead.id);
      setIsApproving(false);
      setConfirmOutreachOpen(false);
      setDrawer(null);
      setToast(`Outreach draft approved for ${selectedLead.name}.`);
    }, 400);
  };

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {/* Row 1: 3 Clean KPI Cards matching Screen 5 wireframe */}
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

      {/* Row 2 & 3: Clean 2x2 Action Cards matching Screen 5 wireframe */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="Pipeline"
          lines={[
            "New → Qualified → Contacted",
            "Proposal → Won",
            `${leads.length} active prospects in workspace`,
          ]}
          actionLabel="Pipeline"
          onAction={() => setDrawer("pipeline")}
        />

        <ActionCard
          title="Lead details"
          lines={[
            selectedLead
              ? `${selectedLead.name} · ${selectedLead.company}`
              : "Company, website and industry",
            `Source: ${selectedLead?.source ?? "Verified inbound"}`,
            `Owner: ${selectedLead?.owner ?? "Workspace team"} · Stage: ${selectedLead?.stage ?? "Qualified"}`,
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

      {/* Pipeline Drawer */}
      <SlideDrawer
        open={drawer === "pipeline"}
        title="Active pipeline"
        subtitle="Select any prospect to inspect details or update stage."
        onClose={() => setDrawer(null)}
      >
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
                  {lead.name} · {lead.company}
                </span>
                <StatusBadge
                  label={lead.stage}
                  tone={lead.stage === "Won" ? "success" : "neutral"}
                />
              </div>
              <p className="text-xs text-slate-copy mt-1">
                {lead.role} · Owner: {lead.owner}
              </p>
              {lead.overdue && (
                <p className="text-xs font-semibold text-[#9E2A2B] mt-1 inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Follow-up overdue ({lead.nextFollowUp})
                </p>
              )}
            </button>
          ))}
        </div>
      </SlideDrawer>

      {/* Lead Detail Drawer */}
      <SlideDrawer
        open={drawer === "detail"}
        title={selectedLead?.name ?? "Lead details"}
        subtitle={
          selectedLead ? `${selectedLead.role} at ${selectedLead.company}` : ""
        }
        onClose={() => setDrawer(null)}
      >
        {selectedLead && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="lead-stage-sel"
                className="block text-xs font-medium text-forest mb-1"
              >
                Pipeline stage
              </label>
              <select
                id="lead-stage-sel"
                disabled={isUpdatingStage}
                value={selectedLead.stage}
                onChange={(e) => {
                  const nextStage = e.target.value as LeadStage;
                  setIsUpdatingStage(true);
                  window.setTimeout(() => {
                    updateLeadStage(selectedLead.id, nextStage);
                    setIsUpdatingStage(false);
                    setDrawer(null);
                    setToast(`Updated ${selectedLead.name} stage → ${nextStage}.`);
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
                <div className="text-xs font-semibold text-slate-copy uppercase">
                  Source
                </div>
                <p className="text-forest">{selectedLead.source}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-copy uppercase">
                  Verified need
                </div>
                <p className="text-forest">{selectedLead.verifiedNeed}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-copy uppercase">
                  Fit rationale
                </div>
                <p className="text-slate-copy">{selectedLead.fitRationale}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-border-subtle space-y-2">
              <div className="text-xs font-semibold text-slate-copy uppercase">
                Recorded history
              </div>
              {selectedLead.notes.map((n, i) => (
                <div
                  key={i}
                  className="text-xs flex justify-between gap-2 py-1"
                >
                  <span className="text-forest">{n.text}</span>
                  <span className="text-muted-copy shrink-0">{n.date}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </SlideDrawer>

      {/* Outreach Drafts Drawer */}
      <SlideDrawer
        open={drawer === "outreach"}
        title="Outreach draft"
        subtitle="Uses supported facts only — requires human review before sending."
        onClose={() => setDrawer(null)}
      >
        {selectedLead && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">
                {selectedLead.name} ({selectedLead.company})
              </span>
              <StatusBadge
                label={selectedLead.outreachApproved ? "Approved" : "Needs review"}
                tone={selectedLead.outreachApproved ? "success" : "warning"}
              />
            </div>
            <div className="p-4 rounded-[12px] bg-offwhite border border-border-subtle text-sm text-forest leading-relaxed">
              {selectedLead.outreachDraft}
            </div>
            {!selectedLead.outreachApproved && (
              <Button
                className="w-full"
                onClick={() => setConfirmOutreachOpen(true)}
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve outreach draft
              </Button>
            )}
          </div>
        )}
      </SlideDrawer>

      {/* Follow-Ups Drawer */}
      <SlideDrawer
        open={drawer === "followups"}
        title="Follow-up queue"
        subtitle="Record follow-up completion with date and notes."
        onClose={() => setDrawer(null)}
      >
        {selectedLead && (
          <form onSubmit={handleCompleteFollowUp} className="space-y-4">
            <div>
              <label
                htmlFor="fu-lead"
                className="block text-xs font-medium text-forest mb-1"
              >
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
                    {l.name} ({l.company}) — Due {l.nextFollowUp}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="fu-note"
                className="block text-xs font-medium text-forest mb-1"
              >
                Completion notes
              </label>
              <textarea
                id="fu-note"
                rows={3}
                required
                placeholder="Summarize outcome and next step..."
                value={followUpNote}
                onChange={(e) => setFollowUpNote(e.target.value)}
                className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              loading={isSavingFollowUp}
              loadingText="Recording..."
            >
              <ClipboardCheck className="w-4 h-4" />
              Mark follow-up complete
            </Button>
          </form>
        )}
      </SlideDrawer>

      <ConfirmModal
        open={confirmOutreachOpen}
        loading={isApproving}
        title="Approve outreach draft?"
        description={`Confirm that the message to ${selectedLead?.name} uses verified facts only.`}
        confirmLabel="Approve draft"
        onConfirm={handleApproveOutreach}
        onCancel={() => setConfirmOutreachOpen(false)}
      />
    </div>
  );
}
