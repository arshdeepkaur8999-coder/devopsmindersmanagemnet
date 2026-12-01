"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Clock,
  RefreshCw,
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
import { INITIAL_CALENDAR_POSTS, WORKSPACE_TIMEZONE } from "@/lib/mock-data";
import type { CalendarPost, CalendarStatus, ScreenStateMode } from "@/lib/types";

const STATUS_TONE: Record<CalendarStatus, "success" | "warning" | "error" | "neutral"> = {
  Scheduled: "neutral",
  Approved: "success",
  Published: "success",
  Failed: "error",
};

export default function PublishingCalendarPage() {
  const [stateMode, setStateMode] = useState<ScreenStateMode>("ready");
  const [viewMode, setViewMode] = useState<"weekly" | "monthly">("weekly");
  const [platformFilter, setPlatformFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [posts, setPosts] = useState<CalendarPost[]>(INITIAL_CALENDAR_POSTS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_CALENDAR_POSTS[0].id);

  const [newDate, setNewDate] = useState(INITIAL_CALENDAR_POSTS[0].scheduledDate);
  const [newTime, setNewTime] = useState(INITIAL_CALENDAR_POSTS[0].scheduledTime);

  const [confirmAction, setConfirmAction] = useState<
    null | { type: "reschedule" } | { type: "retry" }
  >(null);
  const [toast, setToast] = useState<string | null>(null);

  const filteredPosts = posts.filter((p) => {
    const matchPlatform =
      platformFilter === "All" || p.platform === platformFilter;
    const matchStatus = statusFilter === "All" || p.status === statusFilter;
    return matchPlatform && matchStatus;
  });

  const selectedPost =
    posts.find((p) => p.id === selectedId) ?? filteredPosts[0] ?? null;

  const selectPost = (post: CalendarPost) => {
    setSelectedId(post.id);
    setNewDate(post.scheduledDate);
    setNewTime(post.scheduledTime);
  };

  const handleConfirm = () => {
    if (!selectedPost || !confirmAction) return;
    if (confirmAction.type === "reschedule") {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === selectedPost.id
            ? { ...p, scheduledDate: newDate, scheduledTime: newTime }
            : p
        )
      );
      setToast(
        `Rescheduled "${selectedPost.title}" to ${newDate} at ${newTime} (${WORKSPACE_TIMEZONE}).`
      );
    } else if (confirmAction.type === "retry") {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === selectedPost.id
            ? { ...p, status: "Scheduled", failureReason: undefined }
            : p
        )
      );
      setToast(
        `Safe retry queued for "${selectedPost.title}". Preserved draft is now Scheduled.`
      );
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Publishing Calendar"
        description={`Plan and schedule approved posts. All times shown in workspace timezone: ${WORKSPACE_TIMEZONE}.`}
        stateMode={stateMode}
        onStateModeChange={setStateMode}
        actions={
          <div
            role="group"
            aria-label="Calendar view toggle"
            className="inline-flex rounded-[10px] border border-border-subtle bg-surface p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode("weekly")}
              className={`px-3 py-1.5 text-sm font-medium rounded-[8px] cursor-pointer ${
                viewMode === "weekly"
                  ? "bg-soft-green text-forest font-semibold"
                  : "text-slate-copy hover:text-forest"
              }`}
            >
              Weekly
            </button>
            <button
              type="button"
              onClick={() => setViewMode("monthly")}
              className={`px-3 py-1.5 text-sm font-medium rounded-[8px] cursor-pointer ${
                viewMode === "monthly"
                  ? "bg-soft-green text-forest font-semibold"
                  : "text-slate-copy hover:text-forest"
              }`}
            >
              Monthly
            </button>
          </div>
        }
      />

      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {stateMode !== "ready" ? (
        <StatePanel
          mode={stateMode}
          title={stateMode === "empty" ? "No scheduled posts" : undefined}
          message={
            stateMode === "empty"
              ? "Approve a draft in Content Studio to schedule it onto your publishing calendar."
              : undefined
          }
          actionLabel="Return to Live Data"
          onAction={() => setStateMode("ready")}
        />
      ) : (
        <>
          {/* Filters Bar */}
          <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label
                  htmlFor="cal-platform-filter"
                  className="block text-xs font-medium text-slate-copy mb-1"
                >
                  Platform
                </label>
                <select
                  id="cal-platform-filter"
                  value={platformFilter}
                  onChange={(e) => setPlatformFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                >
                  <option value="All">All Platforms</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="X">X</option>
                  <option value="Blog">Blog</option>
                  <option value="Newsletter">Newsletter</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="cal-status-filter"
                  className="block text-xs font-medium text-slate-copy mb-1"
                >
                  Status
                </label>
                <select
                  id="cal-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                >
                  <option value="All">All Statuses</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Approved">Approved</option>
                  <option value="Published">Published</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-medium text-forest bg-soft-green border border-light-green px-3 py-2 rounded-[10px]">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              Showing {viewMode === "weekly" ? "Dec 1 – Dec 7, 2026" : "December 2026"} · {WORKSPACE_TIMEZONE}
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Schedule List / Grid */}
            <div className="lg:col-span-7 space-y-3">
              {filteredPosts.length === 0 ? (
                <StatePanel
                  mode="empty"
                  title="No posts match these filters"
                  message="Try clearing your platform or status filter to view all scheduled items."
                  actionLabel="Reset Filters"
                  onAction={() => {
                    setPlatformFilter("All");
                    setStatusFilter("All");
                  }}
                />
              ) : (
                filteredPosts.map((post) => {
                  const active = post.id === selectedPost?.id;
                  return (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => selectPost(post)}
                      className={`w-full text-left p-4 rounded-[14px] border transition-colors cursor-pointer ${
                        active
                          ? "bg-soft-green border-light-green"
                          : "bg-surface border-border-subtle hover:border-light-green"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-forest bg-offwhite border border-border-subtle px-2 py-0.5 rounded-md">
                              {post.platform}
                            </span>
                            <StatusBadge
                              label={post.status}
                              tone={STATUS_TONE[post.status]}
                            />
                          </div>
                          <h3 className="text-base font-semibold text-forest">
                            {post.title}
                          </h3>
                        </div>
                        <div className="text-right text-xs text-slate-copy">
                          <div className="font-semibold text-forest">
                            {post.scheduledDate}
                          </div>
                          <div>{post.scheduledTime} IST</div>
                        </div>
                      </div>
                      <p className="text-xs text-slate-copy mt-2 line-clamp-2">
                        {post.excerpt}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Detail & Reschedule Panel */}
            <div className="lg:col-span-5">
              {selectedPost && (
                <Card className="p-6 space-y-5">
                  <div className="flex items-start justify-between gap-2 pb-4 border-b border-border-subtle">
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusBadge
                          label={selectedPost.status}
                          tone={STATUS_TONE[selectedPost.status]}
                        />
                        <span className="text-xs text-muted-copy">
                          {selectedPost.platform} · Owner: {selectedPost.owner}
                        </span>
                      </div>
                      <h2 className="text-lg font-semibold text-forest mt-2">
                        {selectedPost.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-sm text-slate-copy leading-relaxed">
                    {selectedPost.excerpt}
                  </p>

                  {selectedPost.status === "Failed" && (
                    <div className="p-4 rounded-[12px] bg-[#FDECEC] border border-[#F4C2C2] space-y-3">
                      <div className="flex items-start gap-2 text-sm font-semibold text-[#9E2A2B]">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>Publishing failed — draft safely preserved</span>
                      </div>
                      <p className="text-xs text-[#9E2A2B]/90">
                        {selectedPost.failureReason}
                      </p>
                      <Button
                        size="sm"
                        onClick={() => setConfirmAction({ type: "retry" })}
                      >
                        <RefreshCw className="w-4 h-4" />
                        Safe Retry Publish
                      </Button>
                    </div>
                  )}

                  <div className="pt-4 border-t border-border-subtle space-y-3">
                    <h3 className="text-sm font-semibold text-forest flex items-center gap-2">
                      <CalendarDays className="w-4 h-4" />
                      Reschedule Post ({WORKSPACE_TIMEZONE})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="resched-date"
                          className="block text-xs font-medium text-forest mb-1"
                        >
                          Date
                        </label>
                        <input
                          id="resched-date"
                          type="date"
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="resched-time"
                          className="block text-xs font-medium text-forest mb-1"
                        >
                          Time (IST)
                        </label>
                        <input
                          id="resched-time"
                          type="time"
                          value={newTime}
                          onChange={(e) => setNewTime(e.target.value)}
                          className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
                        />
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => setConfirmAction({ type: "reschedule" })}
                    >
                      Reschedule (Requires Confirmation)
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </>
      )}

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === "retry"
            ? "Confirm Safe Retry"
            : "Confirm Reschedule"
        }
        description={
          confirmAction?.type === "retry"
            ? `Re-queue "${selectedPost?.title}" for publishing using the preserved draft?`
            : `Move "${selectedPost?.title}" to ${newDate} at ${newTime} (${WORKSPACE_TIMEZONE})?`
        }
        confirmLabel={
          confirmAction?.type === "retry" ? "Queue Safe Retry" : "Confirm Reschedule"
        }
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
