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
import type { ContentDraft, ContentStatus } from "@/lib/types";

const pad2 = (n: number) => String(n).padStart(2, "0");

const STATUS_TONE: Record<ContentStatus, "neutral" | "warning" | "success"> = {
  Draft: "neutral",
  "In Review": "warning",
  Approved: "success",
  Scheduled: "success",
  Published: "success",
};

const GENERATION_STEPS = [
  "Analyzing topic, audience, and platform format...",
  "Applying brand voice & tone guidelines...",
  "Structuring hook, key points, and CTA...",
];

export default function ContentStudioPage() {
  const {
    drafts,
    calendarPosts,
    brand,
    addDraft,
    updateDraft,
    saveDraft,
    publishDraft,
  } = useWorkspace();

  const [drawer, setDrawer] = useState<
    null | "generate" | "edit" | "voice" | "checklist" | "scheduled"
  >(null);
  const [selectedId, setSelectedId] = useState<string>(drafts[0]?.id ?? "");

  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [platform, setPlatform] =
    useState<ContentDraft["platform"]>("LinkedIn");
  const [format, setFormat] = useState<ContentDraft["format"]>("Post");
  const [tone, setTone] = useState<ContentDraft["tone"]>("Technical");
  const [cta, setCta] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [busyAction, setBusyAction] = useState<
    null | "save" | "submit" | "approve" | "publish"
  >(null);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const activeDraft = drafts.find((d) => d.id === selectedId) ?? drafts[0];

  const draftCount = drafts.filter((d) => d.status === "Draft").length;
  const awaitingCount = drafts.filter((d) => d.status === "In Review").length;
  const scheduledPosts = calendarPosts.filter((p) => p.status === "Scheduled");
  const scheduledCount = scheduledPosts.length;

  const clearTimers = () => {
    timersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating || isStreaming) return;
    clearTimers();
    setToast(null);
    setIsGenerating(true);
    setGenerationStep(0);

    const cleanTopic = topic.trim() || "Untitled GrowthOS Draft";
    const cleanAudience = audience.trim() || brand.primaryAudience;
    const cleanCta = cta.trim() || brand.defaultCta;
    const fullBody = `Topic: ${cleanTopic}\nAudience: ${cleanAudience}\n\n1. Start with the core business bottleneck before choosing AI tooling.\n2. Move from proof of concept to production with measurable outcomes.\n3. Keep human review in the loop for accuracy and trust.\n\nNext step: ${cleanCta}`;

    const t1 = window.setTimeout(() => setGenerationStep(1), 500);
    const t2 = window.setTimeout(() => setGenerationStep(2), 1000);
    const t3 = window.setTimeout(() => {
      const newId = `cnt-${Date.now()}`;
      addDraft({
        id: newId,
        title: cleanTopic,
        topic: cleanTopic,
        audience: cleanAudience,
        platform,
        format,
        tone,
        cta: cleanCta,
        body: fullBody,
        status: "Draft",
        updatedAt: "Just now",
        author: "Haman Thapa",
      });
      setSelectedId(newId);
      setTopic("");
      setAudience("");
      setCta("");
      setIsGenerating(false);
      setDrawer("edit");
      setIsStreaming(true);
      setStreamedText("");

      let idx = 0;
      const intervalId = window.setInterval(() => {
        idx += 6;
        if (idx >= fullBody.length) {
          setStreamedText(fullBody);
          setIsStreaming(false);
          window.clearInterval(intervalId);
          setToast("AI draft generated and saved as Draft.");
        } else {
          setStreamedText(fullBody.slice(0, idx));
        }
      }, 20);
      timersRef.current.push(intervalId);
    }, 1500);

    timersRef.current.push(t1, t2, t3);
  };

  const handleSave = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("save");
    const t = window.setTimeout(() => {
      saveDraft(activeDraft.id);
      setBusyAction(null);
      setToast(`Saved edits to "${activeDraft.title}".`);
      setDrawer(null);
    }, 350);
    timersRef.current.push(t);
  };

  const handleSubmitForApproval = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("submit");
    const t = window.setTimeout(() => {
      updateDraft(activeDraft.id, { status: "In Review" });
      setBusyAction(null);
      setToast("Submitted for approval. Publishing remains locked until approved.");
      setDrawer(null);
    }, 350);
    timersRef.current.push(t);
  };

  const handleApprove = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("approve");
    const t = window.setTimeout(() => {
      updateDraft(activeDraft.id, { status: "Approved" });
      setBusyAction(null);
      setToast("Draft approved. Publish is now unlocked.");
      setDrawer(null);
    }, 350);
    timersRef.current.push(t);
  };

  const handleConfirmPublish = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("publish");
    const t = window.setTimeout(() => {
      publishDraft(activeDraft.id);
      setBusyAction(null);
      setConfirmPublishOpen(false);
      setDrawer(null);
      setToast(`Published "${activeDraft.title}" to ${activeDraft.platform}.`);
    }, 450);
    timersRef.current.push(t);
  };

  const progressPct = Math.round(
    ((generationStep + 1) / GENERATION_STEPS.length) * 100
  );

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {/* Row 1: 3 Clean KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Drafts"
          value={pad2(draftCount)}
          onClick={() => {
            const firstDraft = drafts.find((d) => d.status === "Draft");
            if (firstDraft) setSelectedId(firstDraft.id);
            setDrawer("edit");
          }}
        />
        <KpiCard
          label="Awaiting approval"
          value={pad2(awaitingCount)}
          onClick={() => {
            const firstReview = drafts.find((d) => d.status === "In Review");
            if (firstReview) setSelectedId(firstReview.id);
            setDrawer("edit");
          }}
        />
        <KpiCard
          label="Scheduled"
          value={pad2(scheduledCount)}
          onClick={() => setDrawer("scheduled")}
        />
      </section>

      {/* Row 2 & 3: Clean 2x2 Action Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="Create content"
          lines={[
            `Topic: ${activeDraft?.topic ?? "AI document automation"}`,
            `Audience: ${activeDraft?.audience ?? brand.primaryAudience}`,
            `Platform: ${activeDraft?.platform ?? "LinkedIn"} · Format: ${activeDraft?.format ?? "Post"}`,
          ]}
          actionLabel="Generate draft"
          onAction={() => setDrawer("generate")}
        />

        <ActionCard
          title="Draft preview"
          lines={[
            activeDraft?.title ?? "Headline and editable post body",
            `CTA: ${activeDraft?.cta ?? brand.defaultCta}`,
            `Status: ${activeDraft?.status ?? "Draft"} · Editable preview`,
          ]}
          actionLabel="Edit draft"
          onAction={() => setDrawer("edit")}
        />

        <ActionCard
          title="Brand voice checks"
          lines={[
            "Clear, useful and specific",
            "Avoid unsupported claims",
            "Use approved logo and palette",
          ]}
          actionLabel="Review"
          onAction={() => setDrawer("voice")}
        />

        <ActionCard
          title="Publishing checklist"
          lines={[
            "Choose destination account",
            "Confirm approval and schedule",
            "Check image and content",
          ]}
          actionLabel="Checklist"
          onAction={() => setDrawer("checklist")}
        />
      </section>

      {/* Generate Draft Drawer with AI Animation */}
      <SlideDrawer
        open={drawer === "generate"}
        title="Generate content draft"
        subtitle="AI-generated content always starts as an editable Draft."
        onClose={() => !isGenerating && setDrawer(null)}
      >
        {isGenerating ? (
          <Card className="p-5 space-y-5 border-light-green">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-[10px] bg-forest flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-lemon animate-pulse" />
                <span className="absolute -inset-1 rounded-[12px] border-2 border-lemon/70 animate-ping opacity-35" />
              </div>
              <div>
                <p className="text-sm font-semibold text-forest">
                  GrowthOS AI is writing your draft
                </p>
                <p className="text-xs text-slate-copy">
                  {GENERATION_STEPS[generationStep]}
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
              {GENERATION_STEPS.map((s, idx) => (
                <li
                  key={s}
                  className="flex items-center gap-2 text-xs text-forest"
                >
                  {idx < generationStep ? (
                    <CheckCircle2 className="w-4 h-4 text-[#1B5E3A] shrink-0" />
                  ) : idx === generationStep ? (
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
          <form onSubmit={handleGenerate} className="space-y-4">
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
                placeholder="e.g. Automating ops with Conversational AI agents"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <div>
              <label
                htmlFor="cs-audience"
                className="block text-sm font-medium text-forest mb-1"
              >
                Audience
              </label>
              <input
                id="cs-audience"
                type="text"
                required
                placeholder={`e.g. ${brand.primaryAudience}`}
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="cs-platform"
                  className="block text-xs font-medium text-forest mb-1"
                >
                  Platform
                </label>
                <select
                  id="cs-platform"
                  value={platform}
                  onChange={(e) =>
                    setPlatform(e.target.value as ContentDraft["platform"])
                  }
                  className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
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
                  className="block text-xs font-medium text-forest mb-1"
                >
                  Format
                </label>
                <select
                  id="cs-format"
                  value={format}
                  onChange={(e) =>
                    setFormat(e.target.value as ContentDraft["format"])
                  }
                  className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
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
                  className="block text-xs font-medium text-forest mb-1"
                >
                  Tone
                </label>
                <select
                  id="cs-tone"
                  value={tone}
                  onChange={(e) =>
                    setTone(e.target.value as ContentDraft["tone"])
                  }
                  className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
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
                placeholder={`e.g. ${brand.defaultCta}`}
                value={cta}
                onChange={(e) => setCta(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <Button type="submit" className="w-full">
              <Sparkles className="w-4 h-4" />
              Generate draft
            </Button>
          </form>
        )}
      </SlideDrawer>

      {/* Edit & Approve Draft Drawer */}
      <SlideDrawer
        open={drawer === "edit"}
        title="Draft preview & approval"
        subtitle="Select a draft, edit copy, and approve before publishing."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="select-draft"
              className="block text-xs font-medium text-slate-copy mb-1"
            >
              Select workspace draft
            </label>
            <select
              id="select-draft"
              value={activeDraft?.id ?? ""}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
            >
              {drafts.map((d) => (
                <option key={d.id} value={d.id}>
                  [{d.status}] {d.title}
                </option>
              ))}
            </select>
          </div>

          {activeDraft && (
            <>
              <div className="flex items-center justify-between gap-2">
                <StatusBadge
                  label={activeDraft.status}
                  tone={STATUS_TONE[activeDraft.status]}
                />
                {isStreaming && (
                  <span className="text-xs font-semibold text-forest bg-lemon px-2.5 py-0.5 rounded-full animate-pulse">
                    AI writing...
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="edit-title"
                  className="block text-xs font-medium text-forest mb-1"
                >
                  Headline
                </label>
                <input
                  id="edit-title"
                  type="text"
                  value={activeDraft.title}
                  onChange={(e) =>
                    updateDraft(activeDraft.id, { title: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-body"
                  className="block text-xs font-medium text-forest mb-1"
                >
                  Post body
                </label>
                <textarea
                  id="edit-body"
                  rows={8}
                  readOnly={isStreaming}
                  value={isStreaming ? `${streamedText}▍` : activeDraft.body}
                  onChange={(e) =>
                    updateDraft(activeDraft.id, { body: e.target.value })
                  }
                  className="w-full p-3 rounded-[10px] border border-border-subtle bg-offwhite/50 text-sm text-forest leading-relaxed"
                />
              </div>

              {activeDraft.status !== "Approved" &&
                activeDraft.status !== "Published" && (
                  <div className="p-3 rounded-[10px] bg-soft-green text-xs text-forest flex items-center gap-2">
                    <Lock className="w-4 h-4 shrink-0" />
                    Publish remains disabled until this draft is approved.
                  </div>
                )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-subtle">
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={isStreaming}
                    loading={busyAction === "save"}
                    loadingText="Saving..."
                    onClick={handleSave}
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </Button>
                  {activeDraft.status === "Draft" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={isStreaming}
                      loading={busyAction === "submit"}
                      loadingText="Submitting..."
                      onClick={handleSubmitForApproval}
                    >
                      Submit for approval
                    </Button>
                  )}
                  {activeDraft.status === "In Review" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busyAction === "approve"}
                      loadingText="Approving..."
                      onClick={handleApprove}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </Button>
                  )}
                </div>

                <Button
                  size="sm"
                  disabled={activeDraft.status !== "Approved" || isStreaming}
                  onClick={() => setConfirmPublishOpen(true)}
                >
                  <Send className="w-3.5 h-3.5" />
                  {activeDraft.status === "Published" ? "Published" : "Publish"}
                </Button>
              </div>
            </>
          )}
        </div>
      </SlideDrawer>

      {/* Brand Voice Drawer */}
      <SlideDrawer
        open={drawer === "voice"}
        title="Brand voice checks"
        subtitle={`Active brand profile for ${brand.companyName}`}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3 text-sm text-slate-copy">
          <div className="p-4 rounded-[12px] bg-soft-green text-forest">
            <div className="text-xs font-semibold uppercase">Voice Guidelines</div>
            <p className="mt-1">{brand.voiceGuidelines}</p>
          </div>
          <div className="p-4 rounded-[12px] border border-border-subtle">
            <div className="text-xs font-semibold text-forest uppercase">
              Target Audience
            </div>
            <p className="mt-1">{brand.primaryAudience}</p>
          </div>
          <div className="p-4 rounded-[12px] border border-border-subtle">
            <div className="text-xs font-semibold text-forest uppercase">
              Default CTA
            </div>
            <p className="mt-1">{brand.defaultCta}</p>
          </div>
        </div>
      </SlideDrawer>

      {/* Publishing Checklist Drawer */}
      <SlideDrawer
        open={drawer === "checklist"}
        title="Publishing checklist"
        subtitle="Verify before scheduling or publishing externally."
        onClose={() => setDrawer(null)}
      >
        <ul className="space-y-3 text-sm text-forest">
          {[
            "Destination social account is connected via backend OAuth",
            "Draft has been reviewed and explicitly approved by a human",
            "Claims and statistics match verified sources",
            "Approved company logo and brand palette are used",
          ].map((item) => (
            <li
              key={item}
              className="p-3.5 rounded-[10px] border border-border-subtle flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#1B5E3A] shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </SlideDrawer>

      {/* Scheduled Posts Drawer (stays on Content Studio) */}
      <SlideDrawer
        open={drawer === "scheduled"}
        title="Scheduled posts"
        subtitle="Approved content currently queued on your Publishing Calendar."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-2.5">
          {scheduledPosts.length === 0 ? (
            <p className="text-sm text-slate-copy">
              No posts are currently scheduled.
            </p>
          ) : (
            scheduledPosts.map((post) => (
              <div
                key={post.id}
                className="p-4 rounded-[12px] border border-border-subtle space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-forest">
                    {post.title}
                  </span>
                  <StatusBadge label={post.status} tone="neutral" />
                </div>
                <p className="text-xs text-muted-copy">
                  {post.platform} · {post.scheduledDate} at {post.scheduledTime}
                </p>
              </div>
            ))
          )}
        </div>
      </SlideDrawer>

      <ConfirmModal
        open={confirmPublishOpen}
        loading={busyAction === "publish"}
        title="Confirm publication"
        description={`Publish "${activeDraft?.title}" to ${activeDraft?.platform}?`}
        confirmLabel="Publish now"
        onConfirm={handleConfirmPublish}
        onCancel={() => setConfirmPublishOpen(false)}
      />
    </div>
  );
}
