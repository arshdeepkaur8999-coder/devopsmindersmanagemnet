"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Globe, Sparkles, Target } from "lucide-react";
import { Button, Card, ToastBanner } from "@/components/ui/Primitives";
import { ApiClientError } from "@/lib/api-client";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function OnboardingPage() {
  const router = useRouter();
  const {
    activeWorkspace,
    businessProfile,
    v2BackendReady,
    canEdit,
    analyzeOnboardingWebsite,
    saveBusinessProfile,
    createGoal,
    generateGrowthPlan,
  } = useWorkspace();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [website, setWebsite] = useState(businessProfile?.website ?? "");
  const [servicesInput, setServicesInput] = useState(
    (businessProfile?.services ?? []).join(", ")
  );
  const [segmentsInput, setSegmentsInput] = useState(
    (businessProfile?.customer_segments ?? []).join(", ")
  );
  const [marketsInput, setMarketsInput] = useState(
    (businessProfile?.markets ?? []).join(", ")
  );
  const [goalTitle, setGoalTitle] = useState(
    businessProfile?.goal ?? ""
  );
  const [minProjectValue, setMinProjectValue] = useState(
    businessProfile?.min_project_value ? String(businessProfile.min_project_value) : ""
  );
  const [currency, setCurrency] = useState(businessProfile?.currency ?? "USD");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const handleAnalyzeWebsite = async () => {
    if (!website.trim() || isAnalyzing) return;
    setErrorToast(null);
    setIsAnalyzing(true);
    try {
      await analyzeOnboardingWebsite(website.trim());
      setToast("Website analysis queued. Review or edit your business details below.");
      setStep(2);
    } catch (err) {
      setErrorToast(
        err instanceof ApiClientError && err.status === 404
          ? "GrowthOS 2.0 onboarding API (/api/v1/onboarding/analyze) is not deployed on backend yet — continue manually below."
          : err instanceof Error
            ? err.message
            : "Website analysis unavailable — continue with manual setup."
      );
      setStep(2);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirmAndGenerate = async () => {
    if (isSubmitting || !canEdit) return;
    setErrorToast(null);
    setIsSubmitting(true);
    try {
      const services = servicesInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const customer_segments = segmentsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const markets = marketsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await saveBusinessProfile({
        website: website.trim() || null,
        services,
        customer_segments,
        markets,
        goal: goalTitle.trim() || null,
        min_project_value: minProjectValue ? Number(minProjectValue) : null,
        currency,
        confirmed: true,
      });

      await createGoal({
        type: "b2b_projects",
        title: goalTitle.trim() || "Find relevant B2B projects",
        target_value: minProjectValue ? Number(minProjectValue) : undefined,
        currency,
      });

      await generateGrowthPlan();
      setToast("GrowthOS 2.0 profile confirmed & daily plan generated!");
      router.push("/dashboard");
    } catch (err) {
      setErrorToast(
        err instanceof ApiClientError && err.status === 404
          ? "GrowthOS 2.0 endpoints (/business-profile, /goals, /growth-plans/generate) are not deployed on the Render backend yet."
          : err instanceof Error
            ? err.message
            : "Unable to save 2.0 onboarding profile."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      <ToastBanner
        message={errorToast}
        tone="error"
        onDismiss={() => setErrorToast(null)}
      />

      {!v2BackendReady && (
        <Card className="p-4 border-[#F5D99B] bg-[#FEF6E6]/60">
          <p className="text-xs font-semibold text-[#8A5300]">
            GrowthOS 2.0 Backend Endpoints Pending
          </p>
          <p className="text-xs text-[#8A5300]/90 mt-0.5">
            Once <code className="font-mono">/onboarding/analyze</code>,{" "}
            <code className="font-mono">/business-profile</code>,{" "}
            <code className="font-mono">/goals</code>, and{" "}
            <code className="font-mono">/growth-plans/generate</code> are deployed, this 4-step setup will persist live.
          </p>
        </Card>
      )}

      {/* Progress Steps */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { n: 1 as const, label: "01 Profile" },
          { n: 2 as const, label: "02 Audience" },
          { n: 3 as const, label: "03 Goal" },
          { n: 4 as const, label: "04 Start" },
        ].map((item) => (
          <button
            key={item.n}
            type="button"
            onClick={() => setStep(item.n)}
            className={`p-3 rounded-[12px] border text-left text-xs font-semibold transition-colors cursor-pointer ${
              step === item.n
                ? "bg-soft-green border-light-green text-forest"
                : step > item.n
                  ? "bg-surface border-border-subtle text-forest"
                  : "bg-surface border-border-subtle text-muted-copy"
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span>{item.label}</span>
              {step > item.n && <CheckCircle2 className="w-3.5 h-3.5 text-forest" />}
            </div>
          </button>
        ))}
      </div>

      <Card className="p-5 sm:p-6 space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[10px] bg-soft-green text-forest flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-forest">
                  Let&apos;s build {activeWorkspace.name}&apos;s growth plan
                </h2>
                <p className="text-xs text-slate-copy">
                  Analyze your website or skip straight to manual profile setup.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="onb-url" className="block text-xs font-medium text-forest mb-1">
                Website URL (optional)
              </label>
              <input
                id="onb-url"
                type="url"
                placeholder="https://example.com"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                loading={isAnalyzing}
                loadingText="Analyzing..."
                disabled={!website.trim() || !canEdit}
                onClick={handleAnalyzeWebsite}
              >
                <Sparkles className="w-4 h-4" />
                Analyse website
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setStep(2)}
              >
                Enter manually
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-forest">
                Services, Target Market &amp; Ideal Customer
              </h2>
              <p className="text-xs text-slate-copy mt-0.5">
                Confirm what you offer so Opportunity Radar matches relevant projects.
              </p>
            </div>

            <div>
              <label htmlFor="onb-srv" className="block text-xs font-medium text-forest mb-1">
                Services (comma-separated)
              </label>
              <input
                id="onb-srv"
                type="text"
                placeholder="e.g. Voice AI, RAG, Cloud DevOps"
                value={servicesInput}
                onChange={(e) => setServicesInput(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="onb-seg" className="block text-xs font-medium text-forest mb-1">
                  Customer segments
                </label>
                <input
                  id="onb-seg"
                  type="text"
                  placeholder="e.g. SaaS, Recruitment, FinTech"
                  value={segmentsInput}
                  onChange={(e) => setSegmentsInput(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                />
              </div>
              <div>
                <label htmlFor="onb-mkt" className="block text-xs font-medium text-forest mb-1">
                  Target markets / regions
                </label>
                <input
                  id="onb-mkt"
                  type="text"
                  placeholder="e.g. US, India, UK"
                  value={marketsInput}
                  onChange={(e) => setMarketsInput(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <Button variant="secondary" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={() => setStep(3)}>
                Continue to Goal
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[10px] bg-soft-green text-forest flex items-center justify-center">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-forest">
                  Choose your primary growth goal
                </h2>
                <p className="text-xs text-slate-copy">
                  Your daily growth plan and Opportunity Radar prioritize around this goal.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                "Find relevant B2B projects",
                "Attract qualified leads",
                "Launch a product campaign",
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setGoalTitle(preset)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                    goalTitle === preset
                      ? "bg-soft-green border-light-green text-forest font-semibold"
                      : "bg-surface border-border-subtle text-slate-copy hover:text-forest"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="onb-goal" className="block text-xs font-medium text-forest mb-1">
                Goal statement
              </label>
              <input
                id="onb-goal"
                type="text"
                placeholder="e.g. Find relevant B2B projects"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="onb-val" className="block text-xs font-medium text-forest mb-1">
                  Min project value (optional)
                </label>
                <input
                  id="onb-val"
                  type="number"
                  min="0"
                  placeholder="1000"
                  value={minProjectValue}
                  onChange={(e) => setMinProjectValue(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                />
              </div>
              <div>
                <label htmlFor="onb-cur" className="block text-xs font-medium text-forest mb-1">
                  Currency
                </label>
                <select
                  id="onb-cur"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest bg-surface"
                >
                  <option value="USD">USD</option>
                  <option value="INR">INR</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <Button variant="secondary" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button onClick={() => setStep(4)}>
                Review &amp; Start
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-forest">
                Confirm profile &amp; generate your daily plan
              </h2>
              <p className="text-xs text-slate-copy mt-0.5">
                No social account linking required to get started.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/60">
                <p className="text-muted-copy uppercase text-[10.5px]">Services</p>
                <p className="font-semibold text-forest mt-1">
                  {servicesInput || "Not set"}
                </p>
              </div>
              <div className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/60">
                <p className="text-muted-copy uppercase text-[10.5px]">Goal</p>
                <p className="font-semibold text-forest mt-1">{goalTitle}</p>
              </div>
              <div className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/60">
                <p className="text-muted-copy uppercase text-[10.5px]">Segments</p>
                <p className="font-semibold text-forest mt-1">
                  {segmentsInput || "Not set"}
                </p>
              </div>
              <div className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/60">
                <p className="text-muted-copy uppercase text-[10.5px]">Markets</p>
                <p className="font-semibold text-forest mt-1">
                  {marketsInput || "Not set"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <Button variant="secondary" onClick={() => setStep(3)}>
                Back
              </Button>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/dashboard"
                  className="text-xs font-medium text-slate-copy hover:text-forest px-2"
                >
                  Skip integrations for now
                </Link>
                <Button
                  disabled={!canEdit}
                  loading={isSubmitting}
                  loadingText="Generating..."
                  onClick={handleConfirmAndGenerate}
                >
                  <Sparkles className="w-4 h-4" />
                  Generate my growth plan
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
