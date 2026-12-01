"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Lock,
  Save,
  Send,
  Sparkles,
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
import type { ContentDraft, ContentStatus, ScreenStateMode } from "@/lib/types";

const STATUS_TONE: Record<ContentStatus, "neutral" | "warning" | "success"> = {
  Draft: "neutral",
  "In Review": "warning",
  Approved: "success",
  Scheduled: "success",
  Published: "success",
};

const GENERATION_STEPS = [
  "Analyzing topic, audience, and platform format...",
  "Applying DevOpsMinders brand voice & tone...",
  "Structuring hook, key points, and CTA...",
];

export default function ContentStudioPage() {
  const { drafts, brand, addDraft, updateDraft, publishDraft } = useWorkspace();
  const [stateMode, setStateMode] = useState<ScreenStateMode>("ready");
  const [selectedId, setSelectedId] = useState<string>(drafts[0]?.id ?? "");

  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [platform, setPlatform] = useState<ContentDraft["platform"]>("LinkedIn");
  const [format, setFormat] = useState<ContentDraft["format"]>("Carousel");
  const [tone, setTone] = useState<ContentDraft["tone"]>("Technical");
  const [cta, setCta] = useState("");

  // AI generation loading + streaming animation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const timersRef = useRef<number[]>([]);

  const [toast, setToast] = useState<string | null>(null);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [busyAction, setBusyAction] = useState<
    null | "save" | "submit" | "approve" | "publish"
  >(null);

  const activeDraft = drafts.find((d) => d.id === selectedId) ?? drafts[0];

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating || isStreaming) return;

    clearAllTimers();
    setToast(null);
    setIsGenerating(true);
    setGenerationStep(0);

    const cleanTopic = topic.trim() || "Untitled GrowthOS Draft";
    const cleanAudience = audience.trim() || brand.primaryAudience;
    const cleanCta = cta.trim() || brand.defaultCta;

    const fullBody = `Topic: ${cleanTopic}\nAudience: ${cleanAudience}\n\n1. Start with observable baseline metrics before introducing new tooling.\n2. Pair engineering velocity with automated guardrails so reliability scales with headcount.\n3. Review infrastructure spend and deployment frequency together every sprint.\n\nNext step: ${cleanCta}`;

    const t1 = window.setTimeout(() => setGenerationStep(1), 550);
    const t2 = window.setTimeout(() => setGenerationStep(2), 1100);
    const t3 = window.setTimeout(() => {
      const newId = `cnt-${Date.now()}`;
      const generated: ContentDraft = {
        id: newId,
        title: cleanTopic,
        topic: cleanTopic,
        audience: cleanAudience,
        platform,
        format,
        tone,
        cta: cleanCta,
        body: fullBody,
        status: "Draft", // Safety rule: always saved as Draft by default
        updatedAt: "Just now",
        author: "Haman Thapa",
      };

      addDraft(generated);
      setSelectedId(newId);
      setTopic("");
      setAudience("");
      setCta("");
      setIsGenerating(false);
      setIsStreaming(true);
      setStreamedText("");

      // Smooth typewriter streaming animation
      let idx = 0;
      const chunkSize = 6;
      const intervalId = window.setInterval(() => {
        idx += chunkSize;
        if (idx >= fullBody.length) {
          setStreamedText(fullBody);
          setIsStreaming(false);
          window.clearInterval(intervalId);
          setToast(
            "AI finished generating your editable draft (saved with status: Draft)."
          );
        } else {
          setStreamedText(fullBody.slice(0, idx));
        }
      }, 22);
      timersRef.current.push(intervalId);
    }, 1650);

    timersRef.current.push(t1, t2, t3);
  };

  const handleSkipStreaming = () => {
    clearAllTimers();
    setIsStreaming(false);
    if (activeDraft) {
      setStreamedText(activeDraft.body);
      setToast("Draft ready to edit (saved with status: Draft).");
    }
  };

  const handleSave = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("save");
    const t = window.setTimeout(() => {
      setBusyAction(null);
      setToast(`Saved edits to "${activeDraft.title}".`);
    }, 350);
    timersRef.current.push(t);
  };

  const handleSubmitForApproval = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("submit");
    const t = window.setTimeout(() => {
      updateDraft(activeDraft.id, { status: "In Review" });
      setBusyAction(null);
      setToast(
        "Draft submitted for human approval. Publishing remains disabled until approved."
      );
    }, 400);
    timersRef.current.push(t);
  };

  const handleApprove = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("approve");
    const t = window.setTimeout(() => {
      updateDraft(activeDraft.id, { status: "Approved" });
      setBusyAction(null);
      setToast("Draft approved. Publish action is now unlocked.");
    }, 400);
    timersRef.current.push(t);
  };

  const handleConfirmPublish = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("publish");
    const t = window.setTimeout(() => {
      publishDraft(activeDraft.id);
      setBusyAction(null);
      setConfirmPublishOpen(false);
      setToast(
        `Published "${activeDraft.title}" to ${activeDraft.platform} and recorded on Publishing Calendar.`
      );
    }, 550);
    timersRef.current.push(t);
  };

  const progressPct = Math.round(
    ((generationStep + 1) / GENERATION_STEPS.length) * 100
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Content Studio"
        description="Generate, edit, and review brand-aligned content. Every AI-generated item starts as a Draft and requires explicit approval before publishing."
        stateMode={stateMode}
        onStateModeChange={setStateMode}
      />

      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {stateMode !== "ready" ? (
        <StatePanel
          mode={stateMode}
          title={stateMode === "empty" ? "No content drafts yet" : undefined}
          message={
            stateMode === "empty"
              ? "Fill out the creation brief to generate your first editable draft."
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
                Create Content Brief
              </h2>
              <p className="text-xs text-slate-copy mt-0.5">
                AI output is always saved as an editable Draft first.
              </p>

              <form onSubmit={handleGenerate} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="cs-topic"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Topic
                  </label>
                  <input
                    id="cs-topic"
                    type="text"
                    required
                    disabled={isGenerating}
                    placeholder="e.g. Cloud cost governance in Kubernetes"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cs-audience"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Target Audience
                  </label>
                  <input
                    id="cs-audience"
                    type="text"
                    required
                    disabled={isGenerating}
                    placeholder={`e.g. ${brand.primaryAudience}`}
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy disabled:opacity-60"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="cs-platform"
                      className="block text-sm font-medium text-forest mb-1"
                    >
                      Platform
                    </label>
                    <select
                      id="cs-platform"
                      disabled={isGenerating}
                      value={platform}
                      onChange={(e) =>
                        setPlatform(e.target.value as ContentDraft["platform"])
                      }
                      className="w-full min-h-[42px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest disabled:opacity-60"
                    >
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="X">X</option>
                      <option value="Blog">Blog</option>
                      <option value="Newsletter">Newsletter</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="cs-format"
                      className="block text-sm font-medium text-forest mb-1"
                    >
                      Format
                    </label>
                    <select
                      id="cs-format"
                      disabled={isGenerating}
                      value={format}
                      onChange={(e) =>
                        setFormat(e.target.value as ContentDraft["format"])
                      }
                      className="w-full min-h-[42px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest disabled:opacity-60"
                    >
                      <option value="Post">Post</option>
                      <option value="Carousel">Carousel</option>
                      <option value="Thread">Thread</option>
                      <option value="Article">Article</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="cs-tone"
                      className="block text-sm font-medium text-forest mb-1"
                    >
                      Tone
                    </label>
                    <select
                      id="cs-tone"
                      disabled={isGenerating}
                      value={tone}
                      onChange={(e) =>
                        setTone(e.target.value as ContentDraft["tone"])
                      }
                      className="w-full min-h-[42px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest disabled:opacity-60"
                    >
                      <option value="Technical">Technical</option>
                      <option value="Executive">Executive</option>
                      <option value="Educational">Educational</option>
                      <option value="Conversational">Conversational</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cs-cta"
                    className="block text-sm font-medium text-forest mb-1"
                  >
                    Call to Action (CTA)
                  </label>
                  <input
                    id="cs-cta"
                    type="text"
                    disabled={isGenerating}
                    placeholder={`e.g. ${brand.defaultCta}`}
                    value={cta}
                    onChange={(e) => setCta(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy disabled:opacity-60"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isGenerating || isStreaming}
                >
                  {isGenerating || isStreaming ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {isGenerating
                        ? "Generating AI Draft..."
                        : "Writing Draft..."}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Editable Draft
                    </>
                  )}
                </Button>
              </form>
            </Card>

            <Card className="p-4 sm:p-5 space-y-3">
              <h2 className="text-base font-semibold text-forest">
                Workspace Drafts ({drafts.length})
              </h2>
              <div className="space-y-2">
                {drafts.map((item) => {
                  const selected = item.id === activeDraft?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => {
                        if (isStreaming) handleSkipStreaming();
                        setSelectedId(item.id);
                      }}
                      className={`w-full text-left p-3.5 rounded-[10px] border transition-colors cursor-pointer disabled:opacity-60 ${
                        selected
                          ? "bg-soft-green border-light-green"
                          : "bg-surface border-border-subtle hover:bg-offwhite"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <span className="text-sm font-semibold text-forest line-clamp-1 min-w-0">
                          {item.title}
                        </span>
                        <StatusBadge
                          label={item.status}
                          tone={STATUS_TONE[item.status]}
                        />
                      </div>
                      <p className="text-xs text-muted-copy mt-1">
                        {item.platform} · {item.format} · {item.updatedAt}
                      </p>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-7 min-w-0">
            {isGenerating ? (
              <Card className="p-5 sm:p-6 space-y-6 border-light-green">
                {/* Animated AI Generating Header */}
                <div className="flex items-center gap-3.5">
                  <div className="relative w-11 h-11 rounded-[12px] bg-forest flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5 text-lemon animate-pulse" />
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1 rounded-[14px] border-2 border-lemon/70 animate-ping opacity-35"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base sm:text-lg font-semibold text-forest">
                        GrowthOS AI is generating your draft
                      </h2>
                      <StatusBadge label="AI Generating" tone="warning" />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-copy mt-0.5 break-words">
                      {GENERATION_STEPS[generationStep]}
                    </p>
                  </div>
                </div>

                {/* Animated Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-copy">
                    <span>
                      Step {generationStep + 1} of {GENERATION_STEPS.length}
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

                {/* Step Checklist */}
                <ul className="space-y-2.5">
                  {GENERATION_STEPS.map((stepText, idx) => {
                    const done = idx < generationStep;
                    const active = idx === generationStep;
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

                {/* Draft Skeleton Shimmer Preview */}
                <div
                  aria-hidden="true"
                  className="p-4 rounded-[12px] bg-offwhite border border-border-subtle space-y-3"
                >
                  <div className="h-4 w-2/3 rounded bg-light-green/50 animate-pulse" />
                  <div className="h-3 w-full rounded bg-border-subtle/80 animate-pulse" />
                  <div className="h-3 w-11/12 rounded bg-border-subtle/80 animate-pulse" />
                  <div className="h-3 w-4/5 rounded bg-border-subtle/80 animate-pulse" />
                  <div className="h-3 w-3/5 rounded bg-soft-green animate-pulse" />
                </div>
              </Card>
            ) : (
              activeDraft && (
                <Card className="p-4 sm:p-6 space-y-5 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-border-subtle">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge
                          label={activeDraft.status}
                          tone={STATUS_TONE[activeDraft.status]}
                        />
                        {isStreaming && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-lemon text-forest border border-[#c7dc37] animate-pulse">
                            <Sparkles className="w-3.5 h-3.5" />
                            AI writing...
                          </span>
                        )}
                        <span className="text-xs text-muted-copy">
                          {activeDraft.platform} · {activeDraft.format} ·{" "}
                          {activeDraft.tone}
                        </span>
                      </div>
                      <p className="text-xs text-slate-copy mt-1.5 break-words">
                        Audience: {activeDraft.audience} · Updated{" "}
                        {activeDraft.updatedAt}
                      </p>
                    </div>
                    {isStreaming && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleSkipStreaming}
                      >
                        Skip animation
                      </Button>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="draft-title"
                        className="block text-sm font-medium text-forest mb-1"
                      >
                        Draft Title
                      </label>
                      <input
                        id="draft-title"
                        type="text"
                        disabled={isStreaming}
                        value={activeDraft.title}
                        onChange={(e) =>
                          updateDraft(activeDraft.id, { title: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm font-medium text-forest"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="draft-body"
                        className="block text-sm font-medium text-forest mb-1"
                      >
                        Editable Draft Preview
                      </label>
                      <textarea
                        id="draft-body"
                        rows={10}
                        readOnly={isStreaming}
                        value={isStreaming ? `${streamedText}▍` : activeDraft.body}
                        onChange={(e) =>
                          updateDraft(activeDraft.id, { body: e.target.value })
                        }
                        className={`w-full p-3.5 rounded-[10px] border text-sm text-forest leading-relaxed transition-colors ${
                          isStreaming
                            ? "border-light-green bg-soft-green/40"
                            : "border-border-subtle bg-offwhite/50"
                        }`}
                      />
                    </div>
                  </div>

                  {activeDraft.status !== "Approved" &&
                    activeDraft.status !== "Published" && (
                      <div className="p-3.5 rounded-[10px] bg-soft-green border border-light-green flex items-center gap-2.5 text-xs text-forest">
                        <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          <strong>Approval gate active:</strong> Publishing stays
                          disabled until a reviewer explicitly approves this
                          draft.
                        </span>
                      </div>
                    )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-subtle">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button
                        variant="secondary"
                        disabled={isStreaming}
                        loading={busyAction === "save"}
                        loadingText="Saving..."
                        onClick={handleSave}
                      >
                        <Save className="w-4 h-4" />
                        Save Changes
                      </Button>
                      {activeDraft.status === "Draft" && (
                        <Button
                          variant="secondary"
                          disabled={isStreaming}
                          loading={busyAction === "submit"}
                          loadingText="Submitting..."
                          onClick={handleSubmitForApproval}
                        >
                          Submit for Approval
                        </Button>
                      )}
                      {activeDraft.status === "In Review" && (
                        <Button
                          variant="secondary"
                          loading={busyAction === "approve"}
                          loadingText="Approving..."
                          onClick={handleApprove}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Approve Draft
                        </Button>
                      )}
                    </div>

                    <Button
                      disabled={activeDraft.status !== "Approved" || isStreaming}
                      onClick={() => setConfirmPublishOpen(true)}
                    >
                      <Send className="w-4 h-4" />
                      {activeDraft.status === "Published"
                        ? "Published"
                        : "Publish Now"}
                    </Button>
                  </div>
                </Card>
              )
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmPublishOpen}
        loading={busyAction === "publish"}
        title="Confirm Content Publication"
        description={`Publish "${activeDraft?.title}" to ${activeDraft?.platform} immediately? This action will make the post visible externally.`}
        confirmLabel="Confirm & Publish"
        onConfirm={handleConfirmPublish}
        onCancel={() => setConfirmPublishOpen(false)}
      />
    </div>
  );
}
