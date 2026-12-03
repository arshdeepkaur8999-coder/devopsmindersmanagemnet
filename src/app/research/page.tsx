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

const pad2 = (n: number) => String(n).padStart(2, "0");

const RESEARCH_STEPS = [
  "Queuing research job (HTTP 202) & querying external sources...",
  "Validating source URLs, publishers, and retrieval timestamps...",
  "Separating sourced facts from AI recommendations...",
];

export default function MarketResearchPage() {
  const {
    researchReports,
    canEdit,
    createResearchReport,
    convertFindingToContent,
    convertFindingToLead,
  } = useWorkspace();

  const [drawer, setDrawer] = useState<
    null | "run" | "evidence" | "ai" | "briefs"
  >(null);
  const [selectedId, setSelectedId] = useState<string>(
    researchReports[0]?.id ?? ""
  );

  const [market, setMarket] = useState("");
  const [segment, setSegment] = useState("");
  const [query, setQuery] = useState("");

  const [isResearching, setIsResearching] = useState(false);
  const [researchStep, setResearchStep] = useState(0);
  const [confirmConvert, setConfirmConvert] = useState<
    null | { target: "lead" | "content"; text: string; publisher: string }
  >(null);
  const [isConverting, setIsConverting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const activeReport =
    researchReports.find((b) => b.id === selectedId) ?? researchReports[0];

  const totalSources = researchReports.reduce(
    (sum, b) => sum + b.sources.length,
    0
  );
  const totalRecs = researchReports.reduce(
    (sum, b) => sum + b.ai_recommendations.length,
    0
  );

  const handleRunResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isResearching || !canEdit) return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsResearching(true);
    setResearchStep(0);

    const t1 = window.setTimeout(() => setResearchStep(1), 450);
    const t2 = window.setTimeout(() => setResearchStep(2), 900);
    timersRef.current.push(t1, t2);

    const created = await createResearchReport({
      market: market.trim(),
      segment: segment.trim(),
      query: query.trim(),
    });

    const t3 = window.setTimeout(() => {
      setSelectedId(created.id);
      setMarket("");
      setSegment("");
      setQuery("");
      setIsResearching(false);
      setDrawer("evidence");
      setToast(`Saved research report for "${created.market}".`);
    }, 1350);

    timersRef.current.push(t3);
  };

  const handleConfirmConvert = () => {
    if (!confirmConvert || !activeReport || isConverting) return;
    setIsConverting(true);
    const t = window.setTimeout(async () => {
      if (confirmConvert.target === "lead") {
        await convertFindingToLead(
          confirmConvert.text,
          confirmConvert.publisher,
          activeReport.market
        );
        setToast("Created new prospect in Leads & CRM.");
      } else {
        await convertFindingToContent(
          confirmConvert.text,
          confirmConvert.publisher
        );
        setToast("Created new Draft in Content Studio.");
      }
      setIsConverting(false);
      setConfirmConvert(null);
      setDrawer(null);
    }, 400);
    timersRef.current.push(t);
  };

  const progressPct = Math.round(
    ((researchStep + 1) / RESEARCH_STEPS.length) * 100
  );

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Saved briefs"
          value={pad2(researchReports.length)}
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

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="New research brief"
          lines={[
            "Enter target market, segment, and focus question",
            "Collects sourced facts with URLs and retrieval dates",
            "Saves reusable report to workspace",
          ]}
          actionLabel="Run research"
          onAction={() => setDrawer("run")}
        />

        <ActionCard
          title="Verified sourced facts"
          lines={[
            activeReport?.sources[0]?.publisher ?? "External industry reports",
            `Retrieved: ${activeReport?.sources[0]?.retrieved_at ?? "2026-11-28"} · Evidence: ${activeReport?.sources[0]?.evidence_type ?? "high"}`,
            "Convert findings to Lead or Content Brief with confirmation",
          ]}
          actionLabel="View evidence"
          onAction={() => setDrawer("evidence")}
        />

        <ActionCard
          title="AI recommendations"
          lines={[
            activeReport?.ai_recommendations[0] ??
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
            activeReport?.query ?? "Market Opportunity Report",
            `Market: ${activeReport?.market ?? "Startups & Growing Businesses"}`,
            `${researchReports.length} saved research ${researchReports.length === 1 ? "report" : "reports"} available`,
          ]}
          actionLabel="Open briefs"
          onAction={() => setDrawer("briefs")}
        />
      </section>

      <SlideDrawer
        open={drawer === "run"}
        title="Run market research"
        subtitle="POST /api/v1/research · Separates sourced facts from AI suggestions"
        onClose={() => !isResearching && setDrawer(null)}
      >
        {!canEdit ? (
          <div className="p-4 rounded-[12px] bg-[#FEF6E6] text-sm text-[#8A5300]">
            Your current role is read-only (Viewer).
          </div>
        ) : isResearching ? (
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
                <li key={s} className="flex items-center gap-2 text-xs text-forest">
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
              <label htmlFor="mr-market" className="block text-sm font-medium text-forest mb-1">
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
              <label htmlFor="mr-segment" className="block text-sm font-medium text-forest mb-1">
                Segment &amp; geography
              </label>
              <input
                id="mr-segment"
                type="text"
                required
                placeholder="e.g. Conversational AI & EdTech · Global"
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <div>
              <label htmlFor="mr-q" className="block text-sm font-medium text-forest mb-1">
                Focus question
              </label>
              <textarea
                id="mr-q"
                rows={3}
                required
                placeholder="e.g. Which repetitive workflows benefit most from Conversational AI?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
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

      <SlideDrawer
        open={drawer === "evidence"}
        title="Verified sourced facts"
        subtitle={activeReport?.market}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3">
          {activeReport?.sources.map((ev) => (
            <div
              key={ev.id}
              className="p-4 rounded-[12px] border border-border-subtle bg-offwhite/60 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <StatusBadge
                  label={`evidence: ${ev.evidence_type}`}
                  tone={ev.evidence_type === "high" ? "success" : "warning"}
                />
                <span className="text-xs text-muted-copy">
                  Retrieved {ev.retrieved_at}
                </span>
              </div>
              <p className="text-sm text-forest leading-relaxed">{ev.excerpt}</p>
              <a
                href={ev.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-forest underline underline-offset-2"
              >
                {ev.publisher} — {ev.title}
                <ExternalLink className="w-3 h-3" />
              </a>
              {canEdit && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setConfirmConvert({
                        target: "content",
                        text: ev.excerpt,
                        publisher: ev.publisher,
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
                        text: ev.excerpt,
                        publisher: ev.publisher,
                      })
                    }
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    To Lead
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "ai"}
        title="AI recommendations"
        subtitle="Clearly separated from verified facts — review before acting."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3">
          <StatusBadge label="AI Suggestion · Review Required" tone="warning" />
          {activeReport?.ai_recommendations.map((rec, idx) => (
            <div
              key={idx}
              className="p-4 rounded-[12px] bg-soft-green/60 border border-light-green text-sm text-forest"
            >
              {rec}
            </div>
          ))}
        </div>
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "briefs"}
        title="Saved research reports"
        subtitle="Select a report to inspect its sources and recommendations."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-2.5">
          {researchReports.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setSelectedId(b.id);
                setDrawer("evidence");
              }}
              className={`w-full text-left p-4 rounded-[12px] border cursor-pointer transition-colors ${
                b.id === activeReport?.id
                  ? "bg-soft-green border-light-green"
                  : "border-border-subtle hover:bg-offwhite"
              }`}
            >
              <p className="text-sm font-semibold text-forest">{b.query}</p>
              <p className="text-xs text-muted-copy mt-1">
                {b.market} · {b.created_at}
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
