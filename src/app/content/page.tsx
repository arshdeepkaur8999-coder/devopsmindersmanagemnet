"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Loader2,
  Lock,
  RotateCcw,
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
import type { ContentItem, ContentStatus } from "@/lib/api-types";

const pad2 = (n: number) => String(n).padStart(2, "0");

const STATUS_TONE: Record<ContentStatus, "neutral" | "warning" | "success" | "error"> = {
  draft: "neutral",
  awaiting_approval: "warning",
  approved: "success",
  scheduled: "success",
  published: "success",
  failed: "error",
};

const GENERATION_STEPS = [
  "Validating brief & loading workspace brand profile...",
  "Calling backend AI service adapter...",
  "Saving generated output as draft (requires review)...",
];

export default function ContentStudioPage() {
  const {
    contentItems,
    brand,
    canEdit,
    canApproveOrPublish,
    generateContentDraft,
    updateContentItem,
    saveContentItem,
    submitForApproval,
    approveContent,
    rejectContent,
    duplicateContent,
    publishNow,
  } = useWorkspace();

  const [drawer, setDrawer] = useState<
    null | "generate" | "edit" | "voice" | "checklist" | "scheduled"
  >(null);
  const [selectedId, setSelectedId] = useState<string>(contentItems[0]?.id ?? "");

  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [platform, setPlatform] = useState<ContentItem["platform"]>("linkedin");
  const [format, setFormat] = useState<ContentItem["format"]>("text_post");
  const [tone, setTone] = useState("professional, practical");
  const [cta, setCta] = useState("");
  const [rejectComment, setRejectComment] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [busyAction, setBusyAction] = useState<
    null | "save" | "submit" | "approve" | "reject" | "duplicate" | "publish"
  >(null);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const activeDraft =
    contentItems.find((d) => d.id === selectedId) ?? contentItems[0];

  const draftCount = contentItems.filter((d) => d.status === "draft").length;
  const awaitingCount = contentItems.filter(
    (d) => d.status === "awaiting_approval"
  ).length;
  const scheduledPosts = contentItems.filter((p) => p.status === "scheduled");

  const clearTimers = () => {
    timersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating || isStreaming || !canEdit) return;
    clearTimers();
    setToast(null);
    setIsGenerating(true);
    setGenerationStep(0);

    const t1 = window.setTimeout(() => setGenerationStep(1), 450);
    const t2 = window.setTimeout(() => setGenerationStep(2), 900);
    timersRef.current.push(t1, t2);

    const created = await generateContentDraft({
      topic: topic.trim() || "AI Automation for Growing Businesses",
      audience: audience.trim() || brand.audience,
      platform,
      format,
      tone,
      call_to_action: cta.trim() || brand.default_cta,
    });

    const t3 = window.setTimeout(() => {
      setSelectedId(created.id);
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
        if (idx >= created.body.length) {
          setStreamedText(created.body);
          setIsStreaming(false);
          window.clearInterval(intervalId);
          setToast("AI draft saved with status: draft.");
        } else {
          setStreamedText(created.body.slice(0, idx));
        }
      }, 20);
      timersRef.current.push(intervalId);
    }, 1350);
    timersRef.current.push(t3);
  };

  const handleSave = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("save");
    const t = window.setTimeout(async () => {
      await saveContentItem(activeDraft.id);
      setBusyAction(null);
      setToast(`Saved edits to "${activeDraft.title}".`);
      setDrawer(null);
    }, 350);
    timersRef.current.push(t);
  };

  const handleSubmitForApproval = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("submit");
    const t = window.setTimeout(async () => {
      await submitForApproval(activeDraft.id);
      setBusyAction(null);
      setToast("Submitted for approval (awaiting_approval).");
      setDrawer(null);
    }, 350);
    timersRef.current.push(t);
  };

  const handleApprove = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("approve");
    const t = window.setTimeout(async () => {
      await approveContent(activeDraft.id);
      setBusyAction(null);
      setToast("Content approved. Publish is now unlocked.");
      setDrawer(null);
    }, 350);
    timersRef.current.push(t);
  };

  const handleReject = () => {
    if (!activeDraft || !rejectComment.trim() || busyAction) return;
    setBusyAction("reject");
    const t = window.setTimeout(async () => {
      await rejectContent(activeDraft.id, rejectComment.trim());
      setRejectComment("");
      setShowRejectBox(false);
      setBusyAction(null);
      setToast("Returned to draft with reviewer feedback.");
      setDrawer(null);
    }, 350);
    timersRef.current.push(t);
  };

  const handleDuplicate = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("duplicate");
    const t = window.setTimeout(async () => {
      const dup = await duplicateContent(activeDraft.id);
      if (dup) setSelectedId(dup.id);
      setBusyAction(null);
      setToast(`Duplicated "${activeDraft.title}" as a new draft.`);
    }, 350);
    timersRef.current.push(t);
  };

  const handleConfirmPublish = () => {
    if (!activeDraft || busyAction) return;
    setBusyAction("publish");
    const t = window.setTimeout(async () => {
      await publishNow(activeDraft.id);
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

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Drafts"
          value={pad2(draftCount)}
          onClick={() => {
            const first = contentItems.find((d) => d.status === "draft");
            if (first) setSelectedId(first.id);
            setDrawer("edit");
          }}
        />
        <KpiCard
          label="Awaiting approval"
          value={pad2(awaitingCount)}
          onClick={() => {
            const first = contentItems.find(
              (d) => d.status === "awaiting_approval"
            );
            if (first) setSelectedId(first.id);
            setDrawer("edit");
          }}
        />
        <KpiCard
          label="Scheduled"
          value={pad2(scheduledPosts.length)}
          onClick={() => setDrawer("scheduled")}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="Create content"
          lines={[
            `Topic: ${activeDraft?.topic ?? "Conversational AI workflows"}`,
            `Audience: ${activeDraft?.audience ?? brand.audience}`,
            `Platform: ${activeDraft?.platform ?? "linkedin"} · Format: ${activeDraft?.format ?? "text_post"}`,
          ]}
          actionLabel="Generate draft"
          onAction={() => setDrawer("generate")}
        />

        <ActionCard
          title="Draft preview"
          lines={[
            activeDraft?.title ?? "Headline and editable post body",
            `CTA: ${activeDraft?.call_to_action ?? brand.default_cta}`,
            `Status: ${activeDraft?.status ?? "draft"} · Requires review`,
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

      <SlideDrawer
        open={drawer === "generate"}
        title="Generate content draft"
        subtitle="POST /api/v1/content/generate · Saves as draft by default"
        onClose={() => !isGenerating && setDrawer(null)}
      >
        {!canEdit ? (
          <div className="p-4 rounded-[12px] bg-[#FEF6E6] text-sm text-[#8A5300]">
            Your current role is read-only (Viewer). Switch to an Editor/Admin workspace to generate drafts.
          </div>
        ) : isGenerating ? (
          <Card className="p-5 space-y-5 border-light-green">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-[10px] bg-forest flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-lemon animate-pulse" />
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
                <li key={s} className="flex items-center gap-2 text-xs text-forest">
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
              <label htmlFor="cs-topic" className="block text-sm font-medium text-forest mb-1">
                Topic
              </label>
              <input
                id="cs-topic"
                type="text"
                required
                minLength={5}
                placeholder="e.g. Automating ops with Conversational AI agents"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <div>
              <label htmlFor="cs-audience" className="block text-sm font-medium text-forest mb-1">
                Audience
              </label>
              <input
                id="cs-audience"
                type="text"
                required
                placeholder={`e.g. ${brand.audience}`}
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="cs-platform" className="block text-xs font-medium text-forest mb-1">
                  Platform
                </label>
                <select
                  id="cs-platform"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as ContentItem["platform"])}
                  className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                >
                  <option value="linkedin">linkedin</option>
                  <option value="instagram">instagram</option>
                  <option value="facebook">facebook</option>
                  <option value="website">website</option>
                  <option value="x">x</option>
                </select>
              </div>
              <div>
                <label htmlFor="cs-format" className="block text-xs font-medium text-forest mb-1">
                  Format
                </label>
                <select
                  id="cs-format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as ContentItem["format"])}
                  className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                >
                  <option value="text_post">text_post</option>
                  <option value="carousel">carousel</option>
                  <option value="short_article">short_article</option>
                  <option value="caption">caption</option>
                </select>
              </div>
              <div>
                <label htmlFor="cs-tone" className="block text-xs font-medium text-forest mb-1">
                  Tone
                </label>
                <input
                  id="cs-tone"
                  type="text"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                />
              </div>
            </div>
            <div>
              <label htmlFor="cs-cta" className="block text-sm font-medium text-forest mb-1">
                Call to Action (CTA)
              </label>
              <input
                id="cs-cta"
                type="text"
                placeholder={`e.g. ${brand.default_cta}`}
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

      <SlideDrawer
        open={drawer === "edit"}
        title="Draft preview & approval"
        subtitle="PATCH /api/v1/content/{id} · Approve/Reject gated by role"
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="select-draft" className="block text-xs font-medium text-slate-copy mb-1">
              Select workspace content
            </label>
            <select
              id="select-draft"
              value={activeDraft?.id ?? ""}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
            >
              {contentItems.map((d) => (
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

              {activeDraft.reviewer_comment && (
                <div className="p-3 rounded-[10px] bg-[#FEF6E6] border border-[#F5D99B] text-xs text-[#8A5300]">
                  <strong>Reviewer comment:</strong> {activeDraft.reviewer_comment}
                </div>
              )}

              <div>
                <label htmlFor="edit-title" className="block text-xs font-medium text-forest mb-1">
                  Headline
                </label>
                <input
                  id="edit-title"
                  type="text"
                  disabled={!canEdit}
                  value={activeDraft.title}
                  onChange={(e) =>
                    updateContentItem(activeDraft.id, { title: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                />
              </div>

              <div>
                <label htmlFor="edit-body" className="block text-xs font-medium text-forest mb-1">
                  Post body
                </label>
                <textarea
                  id="edit-body"
                  rows={8}
                  readOnly={isStreaming || !canEdit}
                  value={isStreaming ? `${streamedText}▍` : activeDraft.body}
                  onChange={(e) =>
                    updateContentItem(activeDraft.id, { body: e.target.value })
                  }
                  className="w-full p-3 rounded-[10px] border border-border-subtle bg-offwhite/50 text-sm text-forest leading-relaxed"
                />
              </div>

              {activeDraft.status !== "approved" &&
                activeDraft.status !== "published" && (
                  <div className="p-3 rounded-[10px] bg-soft-green text-xs text-forest flex items-center gap-2">
                    <Lock className="w-4 h-4 shrink-0" />
                    Publish remains disabled until status is approved.
                  </div>
                )}

              {showRejectBox && (
                <div className="p-3 rounded-[10px] border border-[#F4C2C2] bg-[#FDECEC]/50 space-y-2">
                  <label htmlFor="rej-comment" className="block text-xs font-semibold text-[#9E2A2B]">
                    Reviewer rejection comment
                  </label>
                  <input
                    id="rej-comment"
                    type="text"
                    placeholder="Explain what needs revision..."
                    value={rejectComment}
                    onChange={(e) => setRejectComment(e.target.value)}
                    className="w-full min-h-[36px] px-3 rounded-[8px] border border-[#F4C2C2] bg-white text-xs text-forest"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      loading={busyAction === "reject"}
                      loadingText="Returning..."
                      onClick={handleReject}
                    >
                      Return to draft
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowRejectBox(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-subtle">
                <div className="flex flex-wrap gap-2">
                  {canEdit && (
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
                  )}
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busyAction === "duplicate"}
                      loadingText="Duplicating..."
                      onClick={handleDuplicate}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Duplicate
                    </Button>
                  )}
                  {canEdit && activeDraft.status === "draft" && (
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
                  {canApproveOrPublish &&
                    activeDraft.status === "awaiting_approval" && (
                      <>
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
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setShowRejectBox(true)}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reject
                        </Button>
                      </>
                    )}
                </div>

                {canApproveOrPublish && (
                  <Button
                    size="sm"
                    disabled={activeDraft.status !== "approved" || isStreaming}
                    onClick={() => setConfirmPublishOpen(true)}
                  >
                    <Send className="w-3.5 h-3.5" />
                    {activeDraft.status === "published" ? "Published" : "Publish"}
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "voice"}
        title="Brand voice checks"
        subtitle={`Active brand profile for ${brand.company_name}`}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3 text-sm text-slate-copy">
          <div className="p-4 rounded-[12px] bg-soft-green text-forest">
            <div className="text-xs font-semibold uppercase">Voice &amp; Tone</div>
            <p className="mt-1">{brand.tone}</p>
          </div>
          <div className="p-4 rounded-[12px] border border-border-subtle">
            <div className="text-xs font-semibold text-forest uppercase">Audience</div>
            <p className="mt-1">{brand.audience}</p>
          </div>
          <div className="p-4 rounded-[12px] border border-border-subtle">
            <div className="text-xs font-semibold text-forest uppercase">Default CTA</div>
            <p className="mt-1">{brand.default_cta}</p>
          </div>
        </div>
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "checklist"}
        title="Publishing checklist"
        subtitle="Verify before scheduling or publishing externally."
        onClose={() => setDrawer(null)}
      >
        <ul className="space-y-3 text-sm text-forest">
          {[
            "Destination social account is connected via backend OAuth",
            "Draft has been reviewed and explicitly approved by an Admin/Owner",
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

      <SlideDrawer
        open={drawer === "scheduled"}
        title="Scheduled posts"
        subtitle="Approved content currently queued on Publishing Calendar."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-2.5">
          {scheduledPosts.length === 0 ? (
            <p className="text-sm text-slate-copy">No posts are currently scheduled.</p>
          ) : (
            scheduledPosts.map((post) => (
              <div key={post.id} className="p-4 rounded-[12px] border border-border-subtle space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-forest">{post.title}</span>
                  <StatusBadge label={post.status} tone="neutral" />
                </div>
                <p className="text-xs text-muted-copy">
                  {post.platform} · {post.scheduled_at?.replace("T", " ") ?? "Pending"}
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
