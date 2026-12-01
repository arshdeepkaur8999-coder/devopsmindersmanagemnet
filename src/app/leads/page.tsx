"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Mail,
} from "lucide-react";
import {
  Button,
  Card,
  ConfirmModal,
  PageHeader,
  StatePanel,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { INITIAL_LEADS } from "@/lib/mock-data";
import type { LeadRecord, LeadStage, ScreenStateMode } from "@/lib/types";

const STAGES: LeadStage[] = ["New", "Qualified", "Contacted", "Proposal", "Won"];

export default function LeadsCrmPage() {
  const [stateMode, setStateMode] = useState<ScreenStateMode>("ready");
  const [leads, setLeads] = useState<LeadRecord[]>(INITIAL_LEADS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_LEADS[0].id);
  const [followUpNote, setFollowUpNote] = useState("");
  const [confirmOutreachOpen, setConfirmOutreachOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selectedLead = leads.find((l) => l.id === selectedId) ?? leads[0];

  const handleStageChange = (newStage: LeadStage) => {
    if (!selectedLead) return;
    setLeads((prev) =>
      prev.map((l) =>
        l.id === selectedLead.id
          ? {
              ...l,
              stage: newStage,
              notes: [
                {
                  date: "Dec 1, 2026",
                  text: `Stage updated from ${l.stage} to ${newStage}.`,
                },
                ...l.notes,
              ],
            }
          : l
      )
    );
    setToast(`Recorded stage change for ${selectedLead.name} → ${newStage}.`);
  };

  const handleCompleteFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !followUpNote.trim()) return;
    setLeads((prev) =>
      prev.map((l) =>
        l.id === selectedLead.id
          ? {
              ...l,
              overdue: false,
              nextFollowUp: "2026-12-08",
              notes: [
                {
                  date: "Dec 1, 2026",
                  text: `Follow-up completed: ${followUpNote.trim()}`,
                },
                ...l.notes,
              ],
            }
          : l
      )
    );
    setFollowUpNote("");
    setToast(`Recorded follow-up completion and notes for ${selectedLead.name}.`);
  };

  const handleApproveOutreach = () => {
    if (!selectedLead) return;
    setLeads((prev) =>
      prev.map((l) =>
        l.id === selectedLead.id ? { ...l, outreachApproved: true } : l
      )
    );
    setConfirmOutreachOpen(false);
    setToast(
      `Outreach draft for ${selectedLead.name} approved by human reviewer.`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leads & CRM"
        description="Track prospects, verified needs, fit rationale, stage history, and human-reviewed outreach drafts."
        stateMode={stateMode}
        onStateModeChange={setStateMode}
      />

      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {stateMode !== "ready" ? (
        <StatePanel
          mode={stateMode}
          title={stateMode === "empty" ? "No leads in pipeline" : undefined}
          message={
            stateMode === "empty"
              ? "Convert verified findings from Market Research or add your first prospect to start tracking follow-ups."
              : undefined
          }
          actionLabel="Return to Live Data"
          onAction={() => setStateMode("ready")}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pipeline Table (scrolls safely on mobile) */}
          <div className="lg:col-span-7">
            <Card className="overflow-hidden">
              <div className="p-4 border-b border-border-subtle flex items-center justify-between">
                <h2 className="text-base font-semibold text-forest">
                  Active Pipeline ({leads.length})
                </h2>
                <span className="text-xs text-muted-copy">
                  Select a lead to inspect details
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[540px]">
                  <thead>
                    <tr className="border-b border-border-subtle bg-offwhite/70 text-xs font-semibold text-slate-copy">
                      <th className="py-3 px-4">Prospect</th>
                      <th className="py-3 px-4">Stage</th>
                      <th className="py-3 px-4">Owner</th>
                      <th className="py-3 px-4">Next Follow-Up</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle text-sm">
                    {leads.map((lead) => {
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
                              {lead.name}
                            </div>
                            <div className="text-xs text-slate-copy">
                              {lead.role} · {lead.company}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge
                              label={lead.stage}
                              tone={
                                lead.stage === "Won"
                                  ? "success"
                                  : lead.stage === "Proposal"
                                    ? "warning"
                                    : "neutral"
                              }
                            />
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-copy">
                            {lead.owner}
                          </td>
                          <td className="py-3.5 px-4">
                            {lead.overdue ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E2A2B]">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                Overdue ({lead.nextFollowUp})
                              </span>
                            ) : (
                              <span className="text-xs text-slate-copy">
                                {lead.nextFollowUp}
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
          </div>

          {/* Lead Detail Panel */}
          <div className="lg:col-span-5 space-y-5">
            {selectedLead && (
              <Card className="p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-border-subtle">
                  <div>
                    <h2 className="text-xl font-semibold text-forest">
                      {selectedLead.name}
                    </h2>
                    <p className="text-xs text-slate-copy mt-0.5">
                      {selectedLead.role} at {selectedLead.company}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="lead-stage" className="sr-only">
                      Lead Stage
                    </label>
                    <select
                      id="lead-stage"
                      value={selectedLead.stage}
                      onChange={(e) =>
                        handleStageChange(e.target.value as LeadStage)
                      }
                      className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-xs font-semibold text-forest"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          Stage: {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Verified Details */}
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-copy uppercase tracking-wide">
                      Source
                    </dt>
                    <dd className="text-forest mt-0.5">{selectedLead.source}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-copy uppercase tracking-wide">
                      Verified Need
                    </dt>
                    <dd className="text-forest mt-0.5">
                      {selectedLead.verifiedNeed}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-copy uppercase tracking-wide">
                      Fit Rationale
                    </dt>
                    <dd className="text-slate-copy mt-0.5">
                      {selectedLead.fitRationale}
                    </dd>
                  </div>
                </dl>

                {/* Outreach Draft for Human Review */}
                <div className="p-4 rounded-[12px] bg-offwhite border border-border-subtle space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-forest flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      Outreach Draft (Supported Facts Only)
                    </span>
                    <StatusBadge
                      label={
                        selectedLead.outreachApproved
                          ? "Approved"
                          : "Needs Review"
                      }
                      tone={selectedLead.outreachApproved ? "success" : "warning"}
                    />
                  </div>
                  <p className="text-xs text-forest leading-relaxed">
                    {selectedLead.outreachDraft}
                  </p>
                  {!selectedLead.outreachApproved && (
                    <Button
                      size="sm"
                      onClick={() => setConfirmOutreachOpen(true)}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve Outreach Draft
                    </Button>
                  )}
                </div>

                {/* Complete Follow-Up Form */}
                <form
                  onSubmit={handleCompleteFollowUp}
                  className="pt-4 border-t border-border-subtle space-y-3"
                >
                  <label
                    htmlFor="followup-note"
                    className="block text-xs font-semibold text-forest"
                  >
                    Log Follow-Up Completion &amp; Notes
                  </label>
                  <textarea
                    id="followup-note"
                    rows={2}
                    required
                    placeholder="Summarize outcome and next commitment..."
                    value={followUpNote}
                    onChange={(e) => setFollowUpNote(e.target.value)}
                    className="w-full p-2.5 rounded-[10px] border border-border-subtle bg-surface text-xs text-forest"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    <ClipboardCheck className="w-4 h-4" />
                    Record Follow-Up
                  </Button>
                </form>

                {/* Activity Log */}
                <div className="pt-3 border-t border-border-subtle space-y-2">
                  <h3 className="text-xs font-semibold text-slate-copy uppercase tracking-wide">
                    Recorded History
                  </h3>
                  <ul className="space-y-2">
                    {selectedLead.notes.map((n, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-copy flex items-start justify-between gap-2"
                      >
                        <span className="text-forest">{n.text}</span>
                        <span className="text-muted-copy shrink-0">
                          {n.date}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmOutreachOpen}
        title="Approve External Outreach Draft?"
        description={`Confirm that the outreach message to ${selectedLead?.name} (${selectedLead?.company}) uses verified facts only and is approved for sending.`}
        confirmLabel="Approve Draft"
        onConfirm={handleApproveOutreach}
        onCancel={() => setConfirmOutreachOpen(false)}
      />
    </div>
  );
}
