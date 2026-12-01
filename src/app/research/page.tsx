"use client";

import React, { useState } from "react";
import {
  BookOpen,
  ExternalLink,
  FilePlus2,
  Search,
  Sparkles,
  UserPlus,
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
import { useWorkspace } from "@/context/WorkspaceContext";
import type { ResearchBrief, ScreenStateMode } from "@/lib/types";

export default function MarketResearchPage() {
  const {
    researchBriefs,
    addResearchBrief,
    convertFindingToContent,
    convertFindingToLead,
  } = useWorkspace();
  const [stateMode, setStateMode] = useState<ScreenStateMode>("ready");
  const [selectedId, setSelectedId] = useState<string>(
    researchBriefs[0]?.id ?? ""
  );

  const [market, setMarket] = useState("Cloud-native Healthcare SaaS");
  const [segment, setSegment] = useState("Series A–C · US & Europe");
  const [question, setQuestion] = useState(
    "What DevOps compliance bottlenecks delay enterprise deals?"
  );

  const [confirmConvert, setConfirmConvert] = useState<
    null | { target: "lead" | "content"; text: string; sourceName: string }
  >(null);
  const [toast, setToast] = useState<string | null>(null);

  const activeBrief =
    researchBriefs.find((b) => b.id === selectedId) ?? researchBriefs[0];

  const handleRunResearch = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `res-${Date.now()}`;
    const newBrief: ResearchBrief = {
      id,
      title: `${market.trim()} — Opportunity Brief`,
      market: market.trim(),
      segment: segment.trim(),
      createdAt: "Just now",
      summary: `Saved research brief for "${question.trim()}". Sourced evidence and AI recommendations are separated below for review.`,
      evidence: [
        {
          id: `ev-${Date.now()}-1`,
          fact: "Regulated SaaS vendors increasingly require automated audit trails inside CI/CD pipelines to close enterprise security reviews.",
          sourceName: "Cloud Security Alliance Industry Report",
          sourceUrl: "https://cloudsecurityalliance.org/research/",
          retrievedAt: "2026-12-01",
          evidenceLevel: "High",
        },
      ],
      aiRecommendations: [
        "Draft an educational checklist on automated SOC 2 / HIPAA deployment evidence for engineering leaders.",
        "Qualify outbound prospects who recently announced Series B funding and enterprise healthcare expansion.",
      ],
    };
    addResearchBrief(newBrief);
    setSelectedId(id);
    setToast(`Saved new market research brief: "${newBrief.title}".`);
  };

  const handleConfirmConvert = () => {
    if (!confirmConvert || !activeBrief) return;
    if (confirmConvert.target === "lead") {
      convertFindingToLead(
        confirmConvert.text,
        confirmConvert.sourceName,
        activeBrief.market
      );
      setToast(
        "Created a new prospect record in Leads & CRM linked to this verified evidence."
      );
    } else {
      convertFindingToContent(confirmConvert.text, confirmConvert.sourceName);
      setToast(
        "Created a new Draft brief in Content Studio referencing this verified finding."
      );
    }
    setConfirmConvert(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Market Research"
        description="Generate evidence-backed market briefs. Every finding displays its source URL and retrieval date, clearly separated from AI recommendations."
        stateMode={stateMode}
        onStateModeChange={setStateMode}
      />

      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {stateMode !== "ready" ? (
        <StatePanel
          mode={stateMode}
          title={stateMode === "empty" ? "No research briefs saved" : undefined}
          message={
            stateMode === "empty"
              ? "Submit a market and research question to generate your first sourced brief."
              : undefined
          }
          actionLabel="Return to Live Data"
          onAction={() => setStateMode("ready")}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6 min-w-0">
            <Card className="p-5">
              <h2 className="text-lg font-semibold text-forest">
                New Research Brief
              </h2>
              <form onSubmit={handleRunResearch} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="mr-market"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Target Market
                  </label>
                  <input
                    id="mr-market"
                    type="text"
                    required
                    value={market}
                    onChange={(e) => setMarket(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mr-segment"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Segment &amp; Geography
                  </label>
                  <input
                    id="mr-segment"
                    type="text"
                    required
                    value={segment}
                    onChange={(e) => setSegment(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mr-question"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Research Focus Question
                  </label>
                  <textarea
                    id="mr-question"
                    rows={3}
                    required
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    className="w-full p-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  />
                </div>

                <Button type="submit" className="w-full">
                  <Search className="w-4 h-4" />
                  Run &amp; Save Research Brief
                </Button>
              </form>
            </Card>

            <Card className="p-5 space-y-3">
              <h2 className="text-base font-semibold text-forest">
                Saved Briefs ({researchBriefs.length})
              </h2>
              <div className="space-y-2">
                {researchBriefs.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedId(b.id)}
                    className={`w-full text-left p-3.5 rounded-[10px] border cursor-pointer transition-colors ${
                      b.id === activeBrief?.id
                        ? "bg-soft-green border-light-green"
                        : "bg-surface border-border-subtle hover:bg-offwhite"
                    }`}
                  >
                    <p className="text-sm font-semibold text-forest">
                      {b.title}
                    </p>
                    <p className="text-xs text-muted-copy mt-1">
                      {b.market} · {b.createdAt}
                    </p>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-7 space-y-6 min-w-0">
            {activeBrief && (
              <>
                <Card className="p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-border-subtle">
                    <div>
                      <h2 className="text-xl font-semibold text-forest">
                        {activeBrief.title}
                      </h2>
                      <p className="text-xs text-muted-copy mt-1">
                        {activeBrief.market} · {activeBrief.segment} · Saved{" "}
                        {activeBrief.createdAt}
                      </p>
                    </div>
                    <StatusBadge
                      label={`${activeBrief.evidence.length} Sourced Facts`}
                      tone="success"
                    />
                  </div>
                  <p className="text-sm text-slate-copy leading-relaxed">
                    {activeBrief.summary}
                  </p>
                </Card>

                <Card className="p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-forest flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      Verified Sourced Facts
                    </h3>
                    <StatusBadge label="External Evidence" tone="success" />
                  </div>

                  <div className="space-y-3">
                    {activeBrief.evidence.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-4 rounded-[12px] border border-border-subtle bg-offwhite/60 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge
                            label={`Evidence: ${ev.evidenceLevel}`}
                            tone={
                              ev.evidenceLevel === "High"
                                ? "success"
                                : "warning"
                            }
                          />
                          <span className="text-xs text-muted-copy">
                            Retrieved {ev.retrievedAt}
                          </span>
                        </div>
                        <p className="text-sm text-forest leading-relaxed">
                          {ev.fact}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <a
                            href={ev.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-forest underline underline-offset-2 hover:text-forest-hover"
                          >
                            {ev.sourceName}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                setConfirmConvert({
                                  target: "content",
                                  text: ev.fact,
                                  sourceName: ev.sourceName,
                                })
                              }
                            >
                              <FilePlus2 className="w-3.5 h-3.5" />
                              To Content Brief
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                setConfirmConvert({
                                  target: "lead",
                                  text: ev.fact,
                                  sourceName: ev.sourceName,
                                })
                              }
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              To Lead
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-6 space-y-4 bg-soft-green/40 border-light-green">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-forest flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      AI Recommendations (Review Required)
                    </h3>
                    <StatusBadge label="AI Suggestion" tone="warning" />
                  </div>
                  <p className="text-xs text-slate-copy">
                    Recommendations are generated from the brief above and are
                    intentionally separated from verified facts. Confirm before
                    acting on them.
                  </p>
                  <ul className="space-y-2.5">
                    {activeBrief.aiRecommendations.map((rec, idx) => (
                      <li
                        key={idx}
                        className="p-3.5 rounded-[10px] bg-surface border border-border-subtle text-sm text-forest"
                      >
                        {rec}
                      </li>
                    ))}
                  </ul>
                </Card>
              </>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmConvert !== null}
        title={
          confirmConvert?.target === "lead"
            ? "Convert Finding to Lead?"
            : "Create Content Brief from Finding?"
        }
        description={`Confirm creating a new ${
          confirmConvert?.target === "lead"
            ? "CRM prospect in Leads & CRM"
            : "Draft in Content Studio"
        } using this verified finding: "${confirmConvert?.text}"`}
        confirmLabel="Confirm & Create"
        onConfirm={handleConfirmConvert}
        onCancel={() => setConfirmConvert(null)}
      />
    </div>
  );
}
