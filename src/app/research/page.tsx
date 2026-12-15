"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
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
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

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
    markReportReviewed,
    loadReportSources,
    convertFindingToContent,
    convertFindingToLead,
  } = useWorkspace();

  const [selectedId, setSelectedId] = useState<string>(
    researchReports[0]?.id ?? ""
  );
  const [market, setMarket] = useState("");
  const [timeWindowDays, setTimeWindowDays] = useState(90);
  const [topic, setTopic] = useState("");

  const [isResearching, setIsResearching] = useState(false);
  const [researchStep, setResearchStep] = useState(0);
  const [confirmConvert, setConfirmConvert] = useState<
    null | { target: "lead" | "content"; text: string; publisher: string }
  >(null);
  const [isConverting, setIsConverting] = useState(false);
  const [isMarkingReviewed, setIsMarkingReviewed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const activeReport =
    researchReports.find((b) => b.id === selectedId) ?? researchReports[0];

  useEffect(() => {
    if (activeReport && activeReport.sources === undefined) {
      void loadReportSources(activeReport.id).catch(() => {});
    }
  }, [activeReport, loadReportSources]);

  const handleRunResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isResearching || !canEdit) return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setErrorToast(null);
    setToast(null);
    setIsResearching(true);
    setResearchStep(0);

    const t1 = window.setTimeout(() => setResearchStep(1), 450);
    const t2 = window.setTimeout(() => setResearchStep(2), 900);
    timersRef.current.push(t1, t2);

    try {
      const created = await createResearchReport({
        topic: topic.trim(),
        market: market.trim(),
        time_window_days: timeWindowDays,
      });

      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      setSelectedId(created.id);
      setMarket("");
      setTimeWindowDays(90);
      setTopic("");
      setToast(`Saved research report for "${created.market}".`);
    } catch (err) {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      setErrorToast(
        err instanceof Error ? err.message : "Unable to run market research."
      );
    } finally {
      setIsResearching(false);
    }
  };

  const handleConfirmConvert = async () => {
    if (!confirmConvert || !activeReport || isConverting) return;
    setErrorToast(null);
    setIsConverting(true);
    try {
      if (confirmConvert.target === "lead") {
        await convertFindingToLead(
          activeReport.id,
          confirmConvert.text,
          confirmConvert.publisher,
          activeReport.market
        );
        setToast("Created new prospect in Leads & CRM.");
      } else {
        await convertFindingToContent(
          activeReport.id,
          confirmConvert.publisher
        );
        setToast("Created new Draft in Content Studio.");
      }
      setConfirmConvert(null);
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to convert finding."
      );
    } finally {
      setIsConverting(false);
    }
  };

  const progressPct = Math.round(
    ((researchStep + 1) / RESEARCH_STEPS.length) * 100
  );

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      <ToastBanner
        message={errorToast}
        tone="error"
        onDismiss={() => setErrorToast(null)}
      />

      {/* Discover Sub-Navigation Tabs */}
      <div className="inline-flex rounded-[10px] border border-border-subtle bg-surface p-1">
        <Link
          href="/opportunities"
          className="px-3 py-1.5 rounded-[8px] text-slate-copy hover:text-forest text-xs font-medium transition-colors"
        >
          Opportunity Radar
        </Link>
        <span className="px-3 py-1.5 rounded-[8px] bg-soft-green text-forest text-xs font-semibold">
          Market Research
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: New Research Form + Saved Reports */}
        <div className="lg:col-span-4 space-y-5 min-w-0">
          {canEdit && (
            <Card className="p-5 space-y-4">
              <h2 className="text-base font-semibold text-forest">
                Run market research
              </h2>
              <form onSubmit={handleRunResearch} className="space-y-3">
                <input
                  aria-label="Target market"
                  type="text"
                  required
                  disabled={isResearching}
                  placeholder="Market (e.g. EdTech & Startups)"
                  value={market}
                  onChange={(e) => setMarket(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                />
                <select
                  aria-label="Time window"
                  disabled={isResearching}
                  value={timeWindowDays}
                  onChange={(e) => setTimeWindowDays(Number(e.target.value))}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                >
                  <option value={30}>Last 30 days</option>
                  <option value={90}>Last 90 days</option>
                  <option value={180}>Last 180 days</option>
                  <option value={365}>Last 365 days</option>
                </select>
                <textarea
                  aria-label="Research topic"
                  rows={3}
                  required
                  minLength={5}
                  disabled={isResearching}
                  placeholder="Research topic (min 5 characters)..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                />
                <Button
                  type="submit"
                  className="w-full"
                  loading={isResearching}
                  loadingText="Running..."
                >
                  <Search className="w-4 h-4" />
                  Run &amp; save report
                </Button>
              </form>
            </Card>
          )}

          <Card className="p-4 space-y-2.5">
            <h2 className="text-sm font-semibold text-forest px-1">
              Saved reports ({researchReports.length})
            </h2>
            {researchReports.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                className={`w-full text-left p-3.5 rounded-[10px] border cursor-pointer transition-colors ${
                  b.id === activeReport?.id
                    ? "bg-soft-green border-light-green"
                    : "border-border-subtle hover:bg-offwhite"
                }`}
              >
                <p className="text-sm font-semibold text-forest line-clamp-1">
                  {b.query ?? b.topic ?? b.market}
                </p>
                <p className="text-xs text-muted-copy mt-0.5">
                  {b.market} · {b.created_at}
                </p>
              </button>
            ))}
          </Card>
        </div>

        {/* Right: Sourced Facts vs AI Recommendations */}
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {isResearching ? (
            <Card className="p-6 space-y-5 border-light-green">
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
            activeReport && (
              <>
                <Card className="p-5 sm:p-6 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-forest">
                      {activeReport.market}
                    </h2>
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        label={`${activeReport.source_count ?? (activeReport.sources ?? []).length} sources`}
                        tone="success"
                      />
                      {activeReport.reviewed_at ? (
                        <StatusBadge label="Reviewed" tone="success" />
                      ) : (
                        canEdit && (
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={isMarkingReviewed}
                            loadingText="Saving..."
                            onClick={async () => {
                              setErrorToast(null);
                              setIsMarkingReviewed(true);
                              try {
                                await markReportReviewed(activeReport.id);
                                setToast("Report marked as reviewed.");
                              } catch (err) {
                                setErrorToast(
                                  err instanceof Error
                                    ? err.message
                                    : "Unable to mark reviewed."
                                );
                              } finally {
                                setIsMarkingReviewed(false);
                              }
                            }}
                          >
                            Mark reviewed
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-copy">
                    {activeReport.analysis?.summary ?? activeReport.summary ?? "Report queued or summary pending."}
                  </p>
                </Card>

                <Card className="p-5 sm:p-6 space-y-3">
                  <h3 className="text-base font-semibold text-forest flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Verified sourced facts
                  </h3>
                  {(activeReport.sources ?? []).length === 0 ? (
                    <p className="text-xs text-muted-copy">
                      No sourced evidence attached yet.
                    </p>
                  ) : (
                    (activeReport.sources ?? []).map((ev) => (
                    <div
                      key={ev.id}
                      className="p-4 rounded-[12px] border border-border-subtle bg-offwhite/50 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge
                          label={`evidence: ${ev.evidence_type}`}
                          tone={
                            ev.evidence_type === "report" ||
                            ev.evidence_type === "statistic"
                              ? "success"
                              : "warning"
                          }
                        />
                        <span className="text-xs text-muted-copy">
                          Retrieved {ev.retrieved_at}
                        </span>
                      </div>
                      <p className="text-sm text-forest leading-relaxed">
                        {ev.excerpt}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        {/^https?:\/\//i.test(ev.source_url) ? (
                          <a
                            href={ev.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-forest underline underline-offset-2"
                          >
                            {ev.publisher} — {ev.title}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-xs font-medium text-slate-copy">
                            {ev.publisher} — {ev.title}
                          </span>
                        )}
                        {canEdit && (
                          <div className="flex flex-wrap gap-2">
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
                    </div>
                    ))
                  )}
                </Card>

                <Card className="p-5 sm:p-6 space-y-3 bg-soft-green/40 border-light-green">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-forest flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      AI recommendations (Review required)
                    </h3>
                    <StatusBadge label="AI Suggestion" tone="warning" />
                  </div>
                  <ul className="space-y-2">
                    {(
                      activeReport.ai_recommendations ??
                      activeReport.analysis?.findings?.map((f) => f.claim) ??
                      []
                    ).map((rec, idx) => (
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
            )
          )}
        </div>
      </div>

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
