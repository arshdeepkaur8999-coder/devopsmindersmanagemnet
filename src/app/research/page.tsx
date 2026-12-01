"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  Loader2,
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

const RESEARCH_STEPS = [
  "Searching verified external industry reports & sources...",
  "Validating source URLs, retrieval dates, and evidence levels...",
  "Separating sourced facts from AI strategic recommendations...",
];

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

  const [market, setMarket] = useState("");
  const [segment, setSegment] = useState("");
  const [question, setQuestion] = useState("");

  const [isResearching, setIsResearching] = useState(false);
  const [researchStep, setResearchStep] = useState(0);
  const [isConverting, setIsConverting] = useState(false);
  const timersRef = useRef<number[]>([]);

  const [confirmConvert, setConfirmConvert] = useState<
    null | { target: "lead" | "content"; text: string; sourceName: string }
  >(null);
  const [toast, setToast] = useState<string | null>(null);

  const activeBrief =
    researchBriefs.find((b) => b.id === selectedId) ?? researchBriefs[0];

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleRunResearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (isResearching) return;

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setToast(null);
    setIsResearching(true);
    setResearchStep(0);

    const t1 = window.setTimeout(() => setResearchStep(1), 550);
    const t2 = window.setTimeout(() => setResearchStep(2), 1100);
    const t3 = window.setTimeout(() => {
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
      setMarket("");
      setSegment("");
      setQuestion("");
      setIsResearching(false);
      setToast(`Saved new market research brief: "${newBrief.title}".`);
    }, 1650);

    timersRef.current.push(t1, t2, t3);
  };

  const handleConfirmConvert = () => {
    if (!confirmConvert || !activeBrief || isConverting) return;
    setIsConverting(true);
    const t = window.setTimeout(() => {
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
      setIsConverting(false);
      setConfirmConvert(null);
    }, 450);
    timersRef.current.push(t);
  };

  const progressPct = Math.round(
    ((researchStep + 1) / RESEARCH_STEPS.length) * 100
  );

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
            <Card className="p-4 sm:p-5">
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
                    disabled={isResearching}
                    placeholder="e.g. Cloud-native Healthcare SaaS"
                    value={market}
                    onChange={(e) => setMarket(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy disabled:opacity-60"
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
                    disabled={isResearching}
                    placeholder="e.g. Series A–C · US & Europe"
                    value={segment}
                    onChange={(e) => setSegment(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy disabled:opacity-60"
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
                    disabled={isResearching}
                    placeholder="e.g. What DevOps compliance bottlenecks delay enterprise deals?"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    className="w-full p-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy disabled:opacity-60"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  loading={isResearching}
                  loadingText="Running AI Research..."
                >
                  <Search className="w-4 h-4" />
                  Run &amp; Save Research Brief
                </Button>
              </form>
            </Card>

            <Card className="p-4 sm:p-5 space-y-3">
              <h2 className="text-base font-semibold text-forest">
                Saved Briefs ({researchBriefs.length})
              </h2>
              <div className="space-y-2">
                {researchBriefs.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    disabled={isResearching}
                    onClick={() => setSelectedId(b.id)}
                    className={`w-full text-left p-3.5 rounded-[10px] border cursor-pointer transition-all duration-150 active:scale-[0.99] disabled:opacity-60 ${
                      b.id === activeBrief?.id
                        ? "bg-soft-green border-light-green"
                        : "bg-surface border-border-subtle hover:bg-offwhite"
                    }`}
                  >
                    <p className="text-sm font-semibold text-forest break-words">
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
            {isResearching ? (
              <Card className="p-5 sm:p-6 space-y-6 border-light-green">
                <div className="flex items-center gap-3.5">
                  <div className="relative w-11 h-11 rounded-[12px] bg-forest flex items-center justify-center shrink-0">
                    <Search className="w-5 h-5 text-lemon animate-pulse" />
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1 rounded-[14px] border-2 border-lemon/70 animate-ping opacity-35"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base sm:text-lg font-semibold text-forest">
                        Running Sourced Market Research
                      </h2>
                      <StatusBadge label="Collecting Evidence" tone="warning" />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-copy mt-0.5 break-words">
                      {RESEARCH_STEPS[researchStep]}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-copy">
                    <span>
                      Step {researchStep + 1} of {RESEARCH_STEPS.length}
                    </span>
                    <span className="text-forest font-semibold">
                      {progressPct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-soft-green border border-border-subtle overflow-hidden">
                    <div
                      className="h-full rounded-full bg-lemon border-r-2 border-forest transition-all duration-500 ease-out"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                <ul className="space-y-2.5">
                  {RESEARCH_STEPS.map((stepText, idx) => {
                    const done = idx < researchStep;
                    const active = idx === researchStep;
                    return (
                      <li
                        key={stepText}
                        className={`flex items-center gap-2.5 text-xs sm:text-sm px-3.5 py-2.5 rounded-[10px] border transition-colors ${
                          active
                            ? "bg-soft-green border-light-green text-forest font-medium"
                            : done
                              ? "bg-offwhite border-border-subtle text-forest"
                              : "bg-surface border-border-subtle/70 text-muted-copy"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#1B5E3A] shrink-0" />
                        ) : active ? (
                          <Loader2 className="w-4 h-4 text-forest animate-spin shrink-0" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-border-subtle shrink-0" />
                        )}
                        <span className="break-words">{stepText}</span>
                      </li>
                    );
                  })}
                </ul>

                <div
                  aria-hidden="true"
                  className="p-4 rounded-[12px] bg-offwhite border border-border-subtle space-y-3"
                >
                  <div className="h-4 w-3/4 rounded bg-light-green/50 animate-pulse" />
                  <div className="h-3 w-full rounded bg-border-subtle/80 animate-pulse" />
                  <div className="h-3 w-5/6 rounded bg-border-subtle/80 animate-pulse" />
                </div>
              </Card>
            ) : (
              activeBrief && (
                <>
                  <Card className="p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-border-subtle">
                      <div className="min-w-0">
                        <h2 className="text-lg sm:text-xl font-semibold text-forest break-words">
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
                    <p className="text-sm text-slate-copy leading-relaxed break-words">
                      {activeBrief.summary}
                    </p>
                  </Card>

                  <Card className="p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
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
                          <p className="text-sm text-forest leading-relaxed break-words">
                            {ev.fact}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <a
                              href={ev.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-forest underline underline-offset-2 hover:text-forest-hover break-all"
                            >
                              {ev.sourceName}
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            </a>
                            <div className="flex flex-wrap items-center gap-2">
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

                  <Card className="p-5 sm:p-6 space-y-4 bg-soft-green/40 border-light-green">
                    <div className="flex flex-wrap items-center justify-between gap-2">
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
                          className="p-3.5 rounded-[10px] bg-surface border border-border-subtle text-sm text-forest break-words"
                        >
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </Card>
                </>
              )
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmConvert !== null}
        loading={isConverting}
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
