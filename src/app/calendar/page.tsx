"use client";

import React, { useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import {
  ActionCard,
  Button,
  ConfirmModal,
  KpiCard,
  SlideDrawer,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { CalendarPost, CalendarStatus } from "@/lib/types";

const pad2 = (n: number) => String(n).padStart(2, "0");

const STATUS_TONE: Record<
  CalendarStatus,
  "success" | "warning" | "error" | "neutral"
> = {
  Scheduled: "neutral",
  Approved: "success",
  Published: "success",
  Failed: "error",
};

export default function PublishingCalendarPage() {
  const {
    calendarPosts,
    drafts,
    brand,
    reschedulePost,
    retryFailedPost,
    updateDraft,
  } = useWorkspace();

  const [viewMode, setViewMode] = useState<"Weekly" | "Monthly">("Weekly");
  const [platformFilter, setPlatformFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [drawer, setDrawer] = useState<
    null | "post" | "controls" | "awaiting"
  >(null);
  const [selectedPost, setSelectedPost] = useState<CalendarPost | null>(
    calendarPosts[0] ?? null
  );
  const [newDate, setNewDate] = useState(
    calendarPosts[0]?.scheduledDate ?? "2026-12-02"
  );
  const [newTime, setNewTime] = useState(
    calendarPosts[0]?.scheduledTime ?? "10:30"
  );
  const [confirmAction, setConfirmAction] = useState<
    null | { type: "reschedule" } | { type: "retry" }
  >(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [approvingDraftId, setApprovingDraftId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const openPostDrawer = (post: CalendarPost) => {
    setSelectedPost(post);
    setNewDate(post.scheduledDate);
    setNewTime(post.scheduledTime);
    setDrawer("post");
  };

  const liveSelected =
    calendarPosts.find((p) => p.id === selectedPost?.id) ?? calendarPosts[0];

  const filteredPosts = calendarPosts.filter((p) => {
    const okPlatform =
      platformFilter === "All" || p.platform === platformFilter;
    const okStatus = statusFilter === "All" || p.status === statusFilter;
    return okPlatform && okStatus;
  });

  const handleConfirm = () => {
    if (!liveSelected || !confirmAction || isConfirming) return;
    setIsConfirming(true);
    window.setTimeout(() => {
      if (confirmAction.type === "reschedule") {
        reschedulePost(liveSelected.id, newDate, newTime);
        setToast(
          `Rescheduled "${liveSelected.title}" to ${newDate} at ${newTime} (${brand.timezone}).`
        );
      } else {
        retryFailedPost(liveSelected.id);
        setToast(`Safe retry queued for "${liveSelected.title}".`);
      }
      setIsConfirming(false);
      setConfirmAction(null);
      setDrawer(null);
    }, 400);
  };

  const thisWeekCount = calendarPosts.filter(
    (p) => p.status === "Scheduled" || p.status === "Approved"
  ).length;
  const awaitingDrafts = drafts.filter((d) => d.status === "In Review");
  const awaitingCount = awaitingDrafts.length;
  const publishedCount = calendarPosts.filter(
    (p) => p.status === "Published"
  ).length;

  const slot1 = calendarPosts[0];
  const slot2 = calendarPosts[1];
  const slot3 = calendarPosts[2];

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {/* Row 1: 3 Clean KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="This week"
          value={pad2(thisWeekCount)}
          onClick={() => setDrawer("controls")}
        />
        <KpiCard
          label="Awaiting approval"
          value={pad2(awaitingCount)}
          onClick={() => setDrawer("awaiting")}
        />
        <KpiCard
          label="Published"
          value={pad2(publishedCount)}
          onClick={() => setDrawer("controls")}
        />
      </section>

      {/* Row 2 & 3: Clean 2x2 Action Cards matching Screen 3 wireframe */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {slot1 && (
          <ActionCard
            title="Monday"
            lines={[
              `${slot1.title} · ${slot1.scheduledTime}`,
              `Platform: ${slot1.platform}`,
              `Status: ${slot1.status}`,
            ]}
            actionLabel="View post"
            onAction={() => openPostDrawer(slot1)}
          />
        )}

        {slot2 && (
          <ActionCard
            title="Wednesday"
            lines={[
              `${slot2.title} · ${slot2.scheduledTime}`,
              `Platform: ${slot2.platform}`,
              `Status: ${slot2.status}`,
            ]}
            badge={
              slot2.status === "Failed"
                ? { label: "Retry needed", tone: "error" }
                : undefined
            }
            actionLabel="Review"
            onAction={() => openPostDrawer(slot2)}
          />
        )}

        {slot3 && (
          <ActionCard
            title="Friday"
            lines={[
              `${slot3.title} · ${slot3.scheduledTime}`,
              `Platform: ${slot3.platform}`,
              `Status: ${slot3.status}`,
            ]}
            actionLabel="Edit schedule"
            onAction={() => openPostDrawer(slot3)}
          />
        )}

        <ActionCard
          title="Calendar controls"
          lines={[
            `View: ${viewMode} · Filter: ${platformFilter} / ${statusFilter}`,
            `Timezone: ${brand.timezone}`,
            "Confirm before rescheduling",
          ]}
          actionLabel="Change view"
          onAction={() => setDrawer("controls")}
        />
      </section>

      {/* Awaiting Approval Drawer (stays on Calendar, lets you approve directly) */}
      <SlideDrawer
        open={drawer === "awaiting"}
        title="Drafts awaiting approval"
        subtitle="Approve drafts before they can be scheduled on the calendar."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3">
          {awaitingDrafts.length === 0 ? (
            <p className="text-sm text-slate-copy">
              No drafts are currently awaiting approval.
            </p>
          ) : (
            awaitingDrafts.map((draft) => (
              <div
                key={draft.id}
                className="p-4 rounded-[12px] border border-border-subtle space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-forest">
                    {draft.title}
                  </span>
                  <StatusBadge label={draft.status} tone="warning" />
                </div>
                <p className="text-xs text-slate-copy">
                  {draft.platform} · {draft.format} · Updated {draft.updatedAt}
                </p>
                <Button
                  size="sm"
                  loading={approvingDraftId === draft.id}
                  loadingText="Approving..."
                  onClick={() => {
                    setApprovingDraftId(draft.id);
                    window.setTimeout(() => {
                      updateDraft(draft.id, { status: "Approved" });
                      setApprovingDraftId(null);
                      setToast(`Approved "${draft.title}" for scheduling.`);
                      setDrawer(null);
                    }, 350);
                  }}
                >
                  Approve draft
                </Button>
              </div>
            ))
          )}
        </div>
      </SlideDrawer>

      {/* Post Detail & Reschedule Drawer */}
      <SlideDrawer
        open={drawer === "post"}
        title={liveSelected?.title ?? "Post schedule"}
        subtitle={`${liveSelected?.platform} · Timezone: ${brand.timezone}`}
        onClose={() => setDrawer(null)}
      >
        {liveSelected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <StatusBadge
                label={liveSelected.status}
                tone={STATUS_TONE[liveSelected.status]}
              />
              <span className="text-xs text-muted-copy">
                Owner: {liveSelected.owner}
              </span>
            </div>

            <p className="text-sm text-slate-copy leading-relaxed">
              {liveSelected.excerpt}
            </p>

            {liveSelected.status === "Failed" && (
              <div className="p-4 rounded-[12px] bg-[#FDECEC] border border-[#F4C2C2] space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#9E2A2B]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Failed publishing — draft safely preserved
                </div>
                <p className="text-xs text-[#9E2A2B]/90">
                  {liveSelected.failureReason}
                </p>
                <Button
                  size="sm"
                  onClick={() => setConfirmAction({ type: "retry" })}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Safe retry publish
                </Button>
              </div>
            )}

            <div className="pt-4 border-t border-border-subtle space-y-3">
              <h3 className="text-sm font-semibold text-forest">
                Reschedule ({brand.timezone})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="cal-date"
                    className="block text-xs font-medium text-forest mb-1"
                  >
                    Date
                  </label>
                  <input
                    id="cal-date"
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cal-time"
                    className="block text-xs font-medium text-forest mb-1"
                  >
                    Time
                  </label>
                  <input
                    id="cal-time"
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                  />
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() => setConfirmAction({ type: "reschedule" })}
              >
                Reschedule post
              </Button>
            </div>
          </div>
        )}
      </SlideDrawer>

      {/* Calendar Controls & Full Schedule Drawer */}
      <SlideDrawer
        open={drawer === "controls"}
        title="Calendar view & filters"
        subtitle={`Workspace timezone: ${brand.timezone}`}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="cal-view"
                className="block text-xs font-medium text-forest mb-1"
              >
                View
              </label>
              <select
                id="cal-view"
                value={viewMode}
                onChange={(e) =>
                  setViewMode(e.target.value as "Weekly" | "Monthly")
                }
                className="w-full min-h-[38px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest"
              >
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="cal-plat"
                className="block text-xs font-medium text-forest mb-1"
              >
                Platform
              </label>
              <select
                id="cal-plat"
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="w-full min-h-[38px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest"
              >
                <option value="All">All</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="X">X</option>
                <option value="Blog">Blog</option>
                <option value="Newsletter">Newsletter</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="cal-stat"
                className="block text-xs font-medium text-forest mb-1"
              >
                Status
              </label>
              <select
                id="cal-stat"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full min-h-[38px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest"
              >
                <option value="All">All</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Approved">Approved</option>
                <option value="Published">Published</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            {filteredPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => openPostDrawer(post)}
                className="w-full text-left p-3.5 rounded-[10px] border border-border-subtle hover:bg-soft-green transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-forest truncate">
                    {post.title}
                  </span>
                  <StatusBadge
                    label={post.status}
                    tone={STATUS_TONE[post.status]}
                  />
                </div>
                <p className="text-xs text-muted-copy mt-1">
                  {post.platform} · {post.scheduledDate} at {post.scheduledTime}
                </p>
              </button>
            ))}
          </div>
        </div>
      </SlideDrawer>

      <ConfirmModal
        open={confirmAction !== null}
        loading={isConfirming}
        title={
          confirmAction?.type === "retry"
            ? "Confirm safe retry"
            : "Confirm reschedule"
        }
        description={
          confirmAction?.type === "retry"
            ? `Re-queue "${liveSelected?.title}" from its preserved draft?`
            : `Move "${liveSelected?.title}" to ${newDate} at ${newTime} (${brand.timezone})?`
        }
        confirmLabel={
          confirmAction?.type === "retry" ? "Safe retry" : "Confirm reschedule"
        }
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
