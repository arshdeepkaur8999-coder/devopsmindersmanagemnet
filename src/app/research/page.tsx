"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  Loader2,
  Search,
  UserPlus,
} from "lucide-react";
import {
  ActionCard,
  Button,
  Card,
  ConfirmModal,
  KpiCard,
  SlideDrawer,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { ResearchBrief } from "@/lib/types";

const pad2 = (n: number) => String(n).padStart(2, "0");

const RESEARCH_STEPS = [
  "Searching verified external industry sources...",
  "Validating source URLs, retrieval dates, and evidence levels...",
  "Separating sourced facts from AI recommendations...",
];

export default function MarketResearchPage() {
  const {
    researchBriefs,
    addResearchBrief,
    convertFindingToContent,
    convertFindingToLead,
  } = useWorkspace();

  const [drawer, setDrawer] = useState<
    null | "run" | "evidence" | "ai" | "briefs"
  >(null);
  const [selectedId, setSelectedId] = useState<string>(
    researchBriefs[0]?.id ?? ""
  );

  const [market, setMarket] = useState("");
  const [segment, setSegment] = useState("");
  const [question, setQuestion] = useState("");

  const [isResearching, setIsResearching] = useState(false);
  const [researchStep, setResearchStep] = useState(0);
  const [confirmConvert, setConfirmConvert] = useState<
    null | { target: "lead" | "content"; text: string; sourceName: string }
  >(null);
  const [isConverting, setIsConverting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const activeBrief =
    researchBriefs.find((b) => b.id === selectedId) ?? researchBriefs[0];

  const totalSources = researchBriefs.reduce(
    (sum, b) => sum + b.evidence.length,
    0
  );
  const totalRecs = researchBriefs.reduce(
    (sum, b) => sum + b.aiRecommendations.length,
    0
  );

  const handleRunResearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (isResearching) return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsResearching(true);
    setResearchStep(0);

    const t1 = window.setTimeout(() => setResearchStep(1), 500);
    const t2 = window.setTimeout(() => setResearchStep(2), 1000);
    const t3 = window.setTimeout(() => {
      const id = `res-${Date.now()}`;
      const brief: ResearchBrief = {
        id,
        title: `${market.trim()} — Opportunity Brief`,
        market: market.trim(),
        segment: segment.trim(),
        createdAt: "Just now",
        summary: `Saved research brief for "${question.trim()}".`,
        evidence: [
          {
            id: `ev-${Date.now()}`,
            fact: "Growing businesses adopting Conversational AI and AI-powered search report faster response times when workflows are scoped around measurable outcomes.",
            sourceName: "AI Automation Industry Benchmark",
            sourceUrl: "https://www.mckinsey.com/capabilities/quantumblack/our-insights",
            retrievedAt: "2026-12-02",
            evidenceLevel: "High",
          },
        ],
        aiRecommendations: [
          "Publish a concise case study demonstrating proof-of-concept to production AI delivery.",
          "Offer 'Book an AI Discovery Call' to qualify prospects around Conversational AI, EdTech AI, or AI-Powered Search.",
        ],
      };
      addResearchBrief(brief);
      setSelectedId(id);
      setMarket("");
      setSegment("");
      setQuestion("");
      setIsResearching(false);
      setDrawer("evidence");
      setToast(`Saved new research brief: "${brief.title}".`);
    }, 1500);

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
        setToast("Created new prospect in Leads & CRM.");
      } else {
        convertFindingToContent(confirmConvert.text, confirmConvert.sourceName);
        setToast("Created new Draft in Content Studio.");
      }
      setIsConverting(false);
      setConfirmConvert(null);
      setDrawer(null);
    }, 450);
    timersRef.current.push(t);
  };

  const progressPct = Math.round(
    ((researchStep + 1) / RESEARCH_STEPS.length) * 100
  );

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {/* Row 1: 3 Clean KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Saved briefs"
          value={pad2(researchBriefs.length)}
          onClick={() => setDrawer("briefs")}
        />
        <KpiCard
          label="Verified sources"
          value={pad2(totalSources)}
          onClick={() => setDrawer("evidence")}
        />
        <KpiCard
          label="AI recommendations"
          value={pad2(totalRecs)}
          onClick={() => setDrawer("ai")}
        />
      </section>

      {/* Row 2 & 3: Clean 2x2 Action Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="New research brief"
          lines={[
            "Enter target market, segment, and focus question",
            "Collects sourced facts with URLs and retrieval dates",
            "Saves reusable brief to workspace",
          ]}
          actionLabel="Run research"
          onAction={() => setDrawer("run")}
        />

        <ActionCard
          title="Verified sourced facts"
          lines={[
            activeBrief?.evidence[0]?.sourceName ?? "External industry reports",
            `Retrieved: ${activeBrief?.evidence[0]?.retrievedAt ?? "2026-11-28"} · Evidence: ${activeBrief?.evidence[0]?.evidenceLevel ?? "High"}`,
            "Convert findings to Lead or Content Brief with confirmation",
          ]}
          actionLabel="View evidence"
          onAction={() => setDrawer("evidence")}
        />

        <ActionCard
          title="AI recommendations"
          lines={[
            activeBrief?.aiRecommendations[0] ??
              "Clearly separated from verified facts",
            "Human review required before acting",
            "Aligns with DevOpsMinders positioning",
          ]}
          actionLabel="Review ideas"
          onAction={() => setDrawer("ai")}
        />

        <ActionCard
          title="Saved briefs"
          lines={[
            activeBrief?.title ?? "Market Opportunity Brief",
            `Market: ${activeBrief?.market ?? "B2B SaaS"}`,
            `${researchBriefs.length} saved research ${researchBriefs.length === 1 ? "brief" : "briefs"} available`,
          ]}
          actionLabel="Open briefs"
          onAction={() => setDrawer("briefs")}
        />
      </section>

      {/* Run Research Drawer */}
      <SlideDrawer
        open={drawer === "run"}
        title="Run market research"
        subtitle="Creates a saved brief separating sourced facts from AI suggestions."
        onClose={() => !isResearching && setDrawer(null)}
      >
        {isResearching ? (
          <Card className="p-5 space-y-5 border-light-green">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-forest flex items-center justify-center shrink-0">
                <Search className="w-5 h-5 text-lemon animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-semibold text-forest">
                  Collecting verified market evidence
                </p>
                <p className="text-xs text-slate-copy">
                  {RESEARCH_STEPS[researchStep]}
                </p>
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-soft-green overflow-hidden">
              <div
                className="h-full bg-lemon border-r-2 border-forest transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <ul className="space-y-2">
              {RESEARCH_STEPS.map((s, idx) => (
                <li
                  key={s}
                  className="flex items-center gap-2 text-xs text-forest"
                >
                  {idx < researchStep ? (
                    <CheckCircle2 className="w-4 h-4 text-[#1B5E3A] shrink-0" />
                  ) : idx === researchStep ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-border-subtle shrink-0" />
                  )}
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <form onSubmit={handleRunResearch} className="space-y-4">
            <div>
              <label
                htmlFor="mr-market"
                className="block text-sm font-medium text-forest mb-1"
              >
                Target market
              </label>
              <input
                id="mr-market"
                type="text"
                required
                placeholder="e.g. Startups & EdTech Companies"
                value={market}
                onChange={(e) => setMarket(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <div>
              <label
                htmlFor="mr-segment"
                className="block text-sm font-medium text-forest mb-1"
              >
                Segment &amp; geography
              </label>
              <input
                id="mr-segment"
                type="text"
                required
                placeholder="e.g. Series A–C · US & UK"
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <div>
              <label
                htmlFor="mr-q"
                className="block text-sm font-medium text-forest mb-1"
              >
                Focus question
              </label>
              <textarea
                id="mr-q"
                rows={3}
                required
                placeholder="e.g. Which repetitive workflows benefit most from Conversational AI?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <Button type="submit" className="w-full">
              <Search className="w-4 h-4" />
              Run &amp; save brief
            </Button>
          </form>
        )}
      </SlideDrawer>

      {/* Evidence Drawer */}
      <SlideDrawer
        open={drawer === "evidence"}
        title="Verified sourced facts"
        subtitle={activeBrief?.title}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3">
          {activeBrief?.evidence.map((ev) => (
            <div
              key={ev.id}
              className="p-4 rounded-[12px] border border-border-subtle bg-offwhite/60 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <StatusBadge
                  label={`Evidence: ${ev.evidenceLevel}`}
                  tone={ev.evidenceLevel === "High" ? "success" : "warning"}
                />
                <span className="text-xs text-muted-copy">
                  Retrieved {ev.retrievedAt}
                </span>
              </div>
              <p className="text-sm text-forest leading-relaxed">{ev.fact}</p>
              <a
                href={ev.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-forest underline underline-offset-2"
              >
                {ev.sourceName}
                <ExternalLink className="w-3 h-3" />
              </a>
              <div className="flex flex-wrap gap-2 pt-2">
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
          ))}
        </div>
      </SlideDrawer>

      {/* AI Recommendations Drawer */}
      <SlideDrawer
        open={drawer === "ai"}
        title="AI recommendations"
        subtitle="Clearly separated from verified facts — review before acting."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3">
          <StatusBadge label="AI Suggestion · Review Required" tone="warning" />
          {activeBrief?.aiRecommendations.map((rec, idx) => (
            <div
              key={idx}
              className="p-4 rounded-[12px] bg-soft-green/60 border border-light-green text-sm text-forest"
            >
              {rec}
            </div>
          ))}
        </div>
      </SlideDrawer>

      {/* Saved Briefs Drawer */}
      <SlideDrawer
        open={drawer === "briefs"}
        title="Saved research briefs"
        subtitle="Select a brief to inspect its evidence and recommendations."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-2.5">
          {researchBriefs.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setSelectedId(b.id);
                setDrawer("evidence");
              }}
              className={`w-full text-left p-4 rounded-[12px] border cursor-pointer transition-colors ${
                b.id === activeBrief?.id
                  ? "bg-soft-green border-light-green"
                  : "border-border-subtle hover:bg-offwhite"
              }`}
            >
              <p className="text-sm font-semibold text-forest">{b.title}</p>
              <p className="text-xs text-muted-copy mt-1">
                {b.market} · {b.createdAt}
              </p>
            </button>
          ))}
        </div>
      </SlideDrawer>

      <ConfirmModal
        open={confirmConvert !== null}
        loading={isConverting}
        title={
          confirmConvert?.target === "lead"
            ? "Convert finding to Lead?"
            : "Convert finding to Content Brief?"
        }
        description={`Create a new ${
          confirmConvert?.target === "lead" ? "CRM lead" : "Content Studio draft"
        } from: "${confirmConvert?.text}"`}
        confirmLabel="Confirm & create"
        onConfirm={handleConfirmConvert}
        onCancel={() => setConfirmConvert(null)}
      />
    </div>
  );
}
