"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Copy,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Send,
  Sparkles,
} from "lucide-react";
import {
  Button,
  Card,
  ConfirmModal,
  SlideDrawer,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { ContentItem, ContentStatus } from "@/lib/api-types";

const STATUS_TONE: Record<
  ContentStatus,
  "neutral" | "warning" | "success" | "error"
> = {
  draft: "neutral",
  awaiting_approval: "warning",
  approved: "success",
  scheduled: "success",
  published: "success",
  failed: "error",
};

function formatTimestamp(raw?: string | null) {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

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
    createManualDraft,
    generateContentDraft,
    updateContentItem,
    saveContentItem,
    submitForApproval,
    approveContent,
    rejectContent,
    duplicateContent,
    publishNow,
  } = useWorkspace();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(contentItems[0]?.id ?? "");
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualBody, setManualBody] = useState("");

  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [platform, setPlatform] = useState<ContentItem["platform"]>("linkedin");
  const [format, setFormat] = useState<ContentItem["format"]>("text_post");
  const [tone, setTone] = useState("professional, practical");
  const [cta, setCta] = useState("");

  const [rejectComment, setRejectComment] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isCreatingManual, setIsCreatingManual] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [busyAction, setBusyAction] = useState<
    null | "save" | "submit" | "approve" | "reject" | "duplicate" | "publish"
  >(null);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const filteredItems = contentItems.filter((c) => {
    const okStatus = statusFilter === "all" || c.status === statusFilter;
    const okPlatform = platformFilter === "all" || c.platform === platformFilter;
    const q = searchQuery.trim().toLowerCase();
    const okSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      (c.topic?.toLowerCase().includes(q) ?? false);
    return okStatus && okPlatform && okSearch;
  });
  const activeDraft =
    contentItems.find((d) => d.id === selectedId) ?? filteredItems[0] ?? contentItems[0];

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
    setErrorToast(null);
    setIsGenerating(true);
    setGenerationStep(0);

    const t1 = window.setTimeout(() => setGenerationStep(1), 450);
    const t2 = window.setTimeout(() => setGenerationStep(2), 900);
    timersRef.current.push(t1, t2);

    try {
      const created = await generateContentDraft({
        topic: topic.trim(),
        audience: audience.trim() || brand.audience || undefined,
        platform,
        format,
        tone: tone.trim() || brand.tone || undefined,
        call_to_action: cta.trim() || brand.default_cta || undefined,
      });

      clearTimers();
      setSelectedId(created.id);
      setTopic("");
      setAudience("");
      setCta("");
      setIsGenerating(false);
      setGenerateOpen(false);
      setIsStreaming(true);
      setStreamedText("");

      let idx = 0;
      const intervalId = window.setInterval(() => {
        idx += 6;
        if (idx >= created.body.length) {
          setStreamedText(created.body);
          setIsStreaming(false);
          window.clearInterval(intervalId);
          setToast("AI draft generated and saved with status: draft.");
        } else {
          setStreamedText(created.body.slice(0, idx));
        }
      }, 20);
      timersRef.current.push(intervalId);
    } catch (err) {
      clearTimers();
      setIsGenerating(false);
      setErrorToast(
        err instanceof Error ? err.message : "Unable to generate AI draft."
      );
    }
  };

  const handleSave = async () => {
    if (!activeDraft || busyAction) return;
    setErrorToast(null);
    setBusyAction("save");
    try {
      await saveContentItem(activeDraft.id);
      setIsEditingPost(false);
      setToast(`Saved edits to "${activeDraft.title}".`);
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to save draft."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!activeDraft || busyAction) return;
    setErrorToast(null);
    setBusyAction("submit");
    try {
      await submitForApproval(activeDraft.id);
      setToast("Submitted for approval (awaiting_approval).");
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to submit for approval."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleApprove = async () => {
    if (!activeDraft || busyAction) return;
    setErrorToast(null);
    setBusyAction("approve");
    try {
      await approveContent(activeDraft.id);
      setIsEditingPost(false);
      setToast("Content approved. Ready to schedule or publish.");
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to approve content."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleReject = async () => {
    if (!activeDraft || !rejectComment.trim() || busyAction) return;
    setErrorToast(null);
    setBusyAction("reject");
    try {
      await rejectContent(activeDraft.id, rejectComment.trim());
      setRejectComment("");
      setShowRejectBox(false);
      setToast("Returned to draft with reviewer feedback.");
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to return draft."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleDuplicate = async () => {
    if (!activeDraft || busyAction) return;
    setErrorToast(null);
    setBusyAction("duplicate");
    try {
      const dup = await duplicateContent(activeDraft.id);
      if (dup) setSelectedId(dup.id);
      setToast(`Duplicated "${activeDraft.title}" as a new draft.`);
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to duplicate draft."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmPublish = async () => {
    if (!activeDraft || busyAction) return;
    setErrorToast(null);
    setBusyAction("publish");
    try {
      await publishNow(activeDraft.id);
      setToast(`Published "${activeDraft.title}" to ${activeDraft.platform}.`);
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to publish content."
      );
    } finally {
      setConfirmPublishOpen(false);
      setBusyAction(null);
    }
  };

  const progressPct = Math.round(
    ((generationStep + 1) / GENERATION_STEPS.length) * 100
  );

  return (
    <div className="space-y-5">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      <ToastBanner
        message={errorToast}
        tone="error"
        onDismiss={() => setErrorToast(null)}
      />

      {/* Create Sub-Navigation Tabs */}
      <div className="inline-flex rounded-[10px] border border-border-subtle bg-surface p-1">
        <span className="px-3 py-1.5 rounded-[8px] bg-soft-green text-forest text-xs font-semibold">
          Drafts &amp; Studio ({contentItems.length})
        </span>
        <Link
          href="/calendar"
          className="px-3 py-1.5 rounded-[8px] text-slate-copy hover:text-forest text-xs font-medium transition-colors"
        >
          Publishing Calendar
        </Link>
      </div>

      {/* Clean Filter & Primary Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "draft", "awaiting_approval", "approved", "scheduled", "published"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-soft-green border-light-green text-forest font-semibold"
                    : "bg-surface border-border-subtle text-slate-copy hover:text-forest"
                }`}
              >
                {st === "all" ? `All (${contentItems.length})` : st}
              </button>
            )
          )}
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by platform"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
            >
              <option value="all">All platforms</option>
              <option value="linkedin">linkedin</option>
              <option value="instagram">instagram</option>
              <option value="facebook">facebook</option>
              <option value="website">website</option>
            </select>
            <input
              aria-label="Search content"
              type="search"
              placeholder="Search drafts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest w-44 sm:w-52"
            />
            <Button variant="secondary" onClick={() => setManualOpen(true)}>
              Manual draft
            </Button>
            <Button onClick={() => setGenerateOpen(true)}>
              <Plus className="w-4 h-4" />
              Generate AI draft
            </Button>
          </div>
        )}
      </div>

      {/* Direct 2-Column SaaS Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Content List */}
        <Card className="lg:col-span-5 p-4 space-y-2.5 min-w-0">
          <div className="px-1 pb-2 border-b border-border-subtle flex items-center justify-between">
            <h2 className="text-sm font-semibold text-forest">
              Workspace content ({filteredItems.length})
            </h2>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredItems.map((item) => {
              const selected = item.id === activeDraft?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setIsEditingPost(false);
                  }}
                  className={`w-full text-left p-3.5 rounded-[10px] border transition-colors cursor-pointer ${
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
                    {item.platform} · {item.format} · {formatTimestamp(item.updated_at)}
                  </p>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Right: Inline Editor & Approval Workflow */}
        <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4 min-w-0">
          {activeDraft ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-subtle">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    label={activeDraft.status}
                    tone={STATUS_TONE[activeDraft.status]}
                  />
                  <span className="px-2 py-0.5 rounded-full bg-offwhite border border-border-subtle text-[11px] font-medium text-forest capitalize">
                    {activeDraft.platform}
                  </span>
                  <span className="text-xs text-muted-copy">
                    {activeDraft.format} · {formatTimestamp(activeDraft.updated_at)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {isStreaming && (
                    <span className="text-xs font-semibold text-forest bg-lemon px-2.5 py-0.5 rounded-full animate-pulse">
                      AI writing...
                    </span>
                  )}
                  {canEdit &&
                    activeDraft.status !== "draft" &&
                    activeDraft.status !== "published" &&
                    !isEditingPost && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setIsEditingPost(true)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                    )}
                </div>
              </div>

              {activeDraft.reviewer_comment && (
                <div className="p-3 rounded-[10px] bg-[#FEF6E6] border border-[#F5D99B] text-xs text-[#8A5300]">
                  <strong>Reviewer comment:</strong> {activeDraft.reviewer_comment}
                </div>
              )}

              {activeDraft.status === "draft" || isEditingPost ? (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="ed-title" className="block text-xs font-medium text-forest mb-1">
                      Title
                    </label>
                    <input
                      id="ed-title"
                      type="text"
                      disabled={!canEdit}
                      value={activeDraft.title}
                      onChange={(e) =>
                        updateContentItem(activeDraft.id, { title: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm font-medium text-forest"
                    />
                  </div>

                  <div>
                    <label htmlFor="ed-body" className="block text-xs font-medium text-forest mb-1">
                      Body copy
                    </label>
                    <textarea
                      id="ed-body"
                      rows={10}
                      readOnly={isStreaming || !canEdit}
                      value={isStreaming ? `${streamedText}▍` : activeDraft.body}
                      onChange={(e) =>
                        updateContentItem(activeDraft.id, { body: e.target.value })
                      }
                      className="w-full p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/50 text-sm text-forest leading-relaxed"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-[12px] border border-border-subtle bg-offwhite/50 p-4 sm:p-5 space-y-3">
                  <h3 className="text-base sm:text-lg font-bold text-forest leading-snug">
                    {activeDraft.title}
                  </h3>
                  <div className="text-sm text-forest/90 leading-relaxed whitespace-pre-line break-words">
                    {isStreaming ? `${streamedText}▍` : activeDraft.body}
                  </div>
                </div>
              )}

              {activeDraft.status !== "approved" &&
                activeDraft.status !== "published" && (
                  <div className="p-3 rounded-[10px] bg-soft-green text-xs text-forest flex items-center gap-2">
                    <Lock className="w-4 h-4 shrink-0" />
                    Publish remains disabled until status is approved.
                  </div>
                )}

              {showRejectBox && (
                <div className="p-3 rounded-[10px] border border-[#F4C2C2] bg-[#FDECEC]/50 space-y-2">
                  <label htmlFor="rej-box" className="block text-xs font-semibold text-[#9E2A2B]">
                    Reviewer comment
                  </label>
                  <input
                    id="rej-box"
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
                    <Button size="sm" variant="ghost" onClick={() => setShowRejectBox(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-subtle">
                <div className="flex flex-wrap gap-2">
                  {canEdit && (activeDraft.status === "draft" || isEditingPost) && (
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
                  {isEditingPost && activeDraft.status !== "draft" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsEditingPost(false)}
                    >
                      Cancel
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
                  <div className="flex flex-wrap items-center gap-2">
                    {activeDraft.status === "approved" && (
                      <Link
                        href="/calendar"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-border-subtle bg-surface hover:bg-offwhite text-xs font-semibold text-forest transition-colors"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        Schedule in Calendar
                      </Link>
                    )}
                    {/* Temporarily commented out until social OAuth accounts are connected
                    <Button
                      size="sm"
                      disabled={activeDraft.status !== "approved" || isStreaming}
                      onClick={() => setConfirmPublishOpen(true)}
                    >
                      <Send className="w-3.5 h-3.5" />
                      {activeDraft.status === "published" ? "Published" : "Publish"}
                    </Button>
                    */}
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-copy">Select or generate a draft.</p>
          )}
        </Card>
      </div>

      {/* Generate AI Draft Drawer */}
      <SlideDrawer
        open={generateOpen}
        title="Generate AI draft"
        subtitle="Generate an AI draft · Saved as draft by default"
        onClose={() => !isGenerating && setGenerateOpen(false)}
      >
        {isGenerating ? (
          <Card className="p-5 space-y-5 border-light-green">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-forest flex items-center justify-center shrink-0">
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
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
              />
            </div>
            <div>
              <label htmlFor="cs-aud" className="block text-sm font-medium text-forest mb-1">
                Audience
              </label>
              <input
                id="cs-aud"
                type="text"
                required
                placeholder={
                  brand.audience ? `e.g. ${brand.audience}` : "Target audience..."
                }
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="cs-plat" className="block text-xs font-medium text-forest mb-1">
                  Platform
                </label>
                <select
                  id="cs-plat"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as ContentItem["platform"])}
                  className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest"
                >
                  <option value="linkedin">linkedin</option>
                  <option value="instagram">instagram</option>
                  <option value="facebook">facebook</option>
                  <option value="website">website</option>
                </select>
              </div>
              <div>
                <label htmlFor="cs-fmt" className="block text-xs font-medium text-forest mb-1">
                  Format
                </label>
                <select
                  id="cs-fmt"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as ContentItem["format"])}
                  className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest"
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
                  className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest"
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
                placeholder={
                  brand.default_cta ? `e.g. ${brand.default_cta}` : "Enter call to action..."
                }
                value={cta}
                onChange={(e) => setCta(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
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
        open={manualOpen}
        title="Create manual draft"
        subtitle="Create a manual draft · Saved as draft"
        onClose={() => setManualOpen(false)}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!manualTitle.trim() || !manualBody.trim() || isCreatingManual) return;
            setErrorToast(null);
            setIsCreatingManual(true);
            try {
              const created = await createManualDraft({
                title: manualTitle.trim(),
                platform,
                format,
                body: manualBody.trim(),
              });
              setSelectedId(created.id);
              setManualTitle("");
              setManualBody("");
              setManualOpen(false);
              setToast(`Created manual draft "${created.title}".`);
            } catch (err) {
              setErrorToast(
                err instanceof Error ? err.message : "Unable to create draft."
              );
            } finally {
              setIsCreatingManual(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="md-title" className="block text-sm font-medium text-forest mb-1">
              Title
            </label>
            <input
              id="md-title"
              type="text"
              required
              placeholder="e.g. Conversational AI Case Study"
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="md-plat" className="block text-xs font-medium text-forest mb-1">
                Platform
              </label>
              <select
                id="md-plat"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as ContentItem["platform"])}
                className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest bg-surface"
              >
                <option value="linkedin">linkedin</option>
                <option value="instagram">instagram</option>
                <option value="facebook">facebook</option>
                <option value="website">website</option>
              </select>
            </div>
            <div>
              <label htmlFor="md-fmt" className="block text-xs font-medium text-forest mb-1">
                Format
              </label>
              <select
                id="md-fmt"
                value={format}
                onChange={(e) => setFormat(e.target.value as ContentItem["format"])}
                className="w-full min-h-[40px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest bg-surface"
              >
                <option value="text_post">text_post</option>
                <option value="carousel">carousel</option>
                <option value="short_article">short_article</option>
                <option value="caption">caption</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="md-body" className="block text-sm font-medium text-forest mb-1">
              Body copy
            </label>
            <textarea
              id="md-body"
              rows={7}
              required
              placeholder="Write your draft content..."
              value={manualBody}
              onChange={(e) => setManualBody(e.target.value)}
              className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            loading={isCreatingManual}
            loadingText="Creating draft..."
          >
            Save manual draft
          </Button>
        </form>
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
