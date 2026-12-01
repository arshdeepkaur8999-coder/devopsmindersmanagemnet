"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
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
import { INITIAL_DRAFTS } from "@/lib/mock-data";
import type { ContentDraft, ContentStatus, ScreenStateMode } from "@/lib/types";

const STATUS_TONE: Record<ContentStatus, "neutral" | "warning" | "success"> = {
  Draft: "neutral",
  "In Review": "warning",
  Approved: "success",
  Scheduled: "success",
  Published: "success",
};

export default function ContentStudioPage() {
  const [stateMode, setStateMode] = useState<ScreenStateMode>("ready");
  const [drafts, setDrafts] = useState<ContentDraft[]>(INITIAL_DRAFTS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_DRAFTS[0].id);

  // Generator form inputs (persistent labels per spec)
  const [topic, setTopic] = useState("Cloud cost governance in Kubernetes");
  const [audience, setAudience] = useState("CTOs & VP Engineering (B2B SaaS)");
  const [platform, setPlatform] = useState<ContentDraft["platform"]>("LinkedIn");
  const [format, setFormat] = useState<ContentDraft["format"]>("Carousel");
  const [tone, setTone] = useState<ContentDraft["tone"]>("Technical");
  const [cta, setCta] = useState("Book a 20-minute DevOps readiness audit");

  const [toast, setToast] = useState<string | null>(null);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);

  const activeDraft = drafts.find((d) => d.id === selectedId) ?? drafts[0];

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `cnt-${Date.now()}`;
    const generated: ContentDraft = {
      id: newId,
      title: topic.trim() || "Untitled GrowthOS Draft",
      topic: topic.trim(),
      audience: audience.trim(),
      platform,
      format,
      tone,
      cta: cta.trim(),
      body: `Topic: ${topic}\nAudience: ${audience}\n\n1. Start with observable baseline metrics before introducing new tooling.\n2. Pair engineering velocity with automated guardrails so reliability scales with headcount.\n3. Review infrastructure spend and deployment frequency together every sprint.\n\nNext step: ${cta}`,
      status: "Draft", // Safety rule: always saved as Draft by default
      updatedAt: "Just now · IST",
      author: "Haman Thapa",
    };
    setDrafts((prev) => [generated, ...prev]);
    setSelectedId(newId);
    setToast("Generated new editable draft and saved with status: Draft.");
  };

  const updateActiveDraft = (patch: Partial<ContentDraft>) => {
    if (!activeDraft) return;
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === activeDraft.id
          ? { ...d, ...patch, updatedAt: "Just now · IST" }
          : d
      )
    );
  };

  const handleSave = () => {
    setToast(`Saved edits to "${activeDraft.title}".`);
  };

  const handleSubmitForApproval = () => {
    updateActiveDraft({ status: "In Review" });
    setToast("Draft submitted for human approval. Publishing remains disabled until approved.");
  };

  const handleApprove = () => {
    updateActiveDraft({ status: "Approved" });
    setToast("Draft approved. Publish action is now unlocked.");
  };

  const handleConfirmPublish = () => {
    updateActiveDraft({ status: "Published" });
    setConfirmPublishOpen(false);
    setToast(`Published "${activeDraft.title}" to ${activeDraft.platform}.`);
  };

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
          {/* Left column: Creation Brief + Draft Queue */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="p-5">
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
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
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
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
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
                      value={platform}
                      onChange={(e) =>
                        setPlatform(e.target.value as ContentDraft["platform"])
                      }
                      className="w-full min-h-[42px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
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
                      value={format}
                      onChange={(e) =>
                        setFormat(e.target.value as ContentDraft["format"])
                      }
                      className="w-full min-h-[42px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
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
                      value={tone}
                      onChange={(e) =>
                        setTone(e.target.value as ContentDraft["tone"])
                      }
                      className="w-full min-h-[42px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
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
                    value={cta}
                    onChange={(e) => setCta(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                  />
                </div>

                <Button type="submit" className="w-full">
                  <Sparkles className="w-4 h-4" />
                  Generate Editable Draft
                </Button>
              </form>
            </Card>

            {/* Saved Drafts List */}
            <Card className="p-5 space-y-3">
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
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full text-left p-3.5 rounded-[10px] border transition-colors cursor-pointer ${
                        selected
                          ? "bg-soft-green border-light-green"
                          : "bg-surface border-border-subtle hover:bg-offwhite"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-forest line-clamp-1">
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

          {/* Right column: Editable Draft Preview & Approval Gate */}
          <div className="lg:col-span-7">
            {activeDraft && (
              <Card className="p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-border-subtle">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        label={activeDraft.status}
                        tone={STATUS_TONE[activeDraft.status]}
                      />
                      <span className="text-xs text-muted-copy">
                        {activeDraft.platform} · {activeDraft.format} ·{" "}
                        {activeDraft.tone}
                      </span>
                    </div>
                    <p className="text-xs text-slate-copy mt-1.5">
                      Audience: {activeDraft.audience} · Updated {activeDraft.updatedAt}
                    </p>
                  </div>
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
                      value={activeDraft.title}
                      onChange={(e) =>
                        updateActiveDraft({ title: e.target.value })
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
                      value={activeDraft.body}
                      onChange={(e) =>
                        updateActiveDraft({ body: e.target.value })
                      }
                      className="w-full p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/50 text-sm text-forest leading-relaxed"
                    />
                  </div>
                </div>

                {/* Approval Guard Notice */}
                {activeDraft.status !== "Approved" &&
                  activeDraft.status !== "Published" && (
                    <div className="p-3.5 rounded-[10px] bg-soft-green border border-light-green flex items-center gap-2.5 text-xs text-forest">
                      <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        <strong>Approval gate active:</strong> Publishing stays
                        disabled until a reviewer explicitly approves this draft.
                      </span>
                    </div>
                  )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-subtle">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button variant="secondary" onClick={handleSave}>
                      <Save className="w-4 h-4" />
                      Save Changes
                    </Button>
                    {activeDraft.status === "Draft" && (
                      <Button
                        variant="secondary"
                        onClick={handleSubmitForApproval}
                      >
                        Submit for Approval
                      </Button>
                    )}
                    {activeDraft.status === "In Review" && (
                      <Button variant="secondary" onClick={handleApprove}>
                        <CheckCircle2 className="w-4 h-4" />
                        Approve Draft
                      </Button>
                    )}
                  </div>

                  <Button
                    disabled={activeDraft.status !== "Approved"}
                    onClick={() => setConfirmPublishOpen(true)}
                  >
                    <Send className="w-4 h-4" />
                    {activeDraft.status === "Published"
                      ? "Published"
                      : "Publish Now"}
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmPublishOpen}
        title="Confirm Content Publication"
        description={`Publish "${activeDraft?.title}" to ${activeDraft?.platform} immediately? This action will make the post visible externally.`}
        confirmLabel="Confirm & Publish"
        onConfirm={handleConfirmPublish}
        onCancel={() => setConfirmPublishOpen(false)}
      />
    </div>
  );
}
