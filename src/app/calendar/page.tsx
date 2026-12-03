"use client";

import React, { useState } from "react";
import { AlertCircle, RefreshCw, Trash2 } from "lucide-react";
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
import type { ContentItem, ContentStatus } from "@/lib/api-types";

const pad2 = (n: number) => String(n).padStart(2, "0");

const STATUS_TONE: Record<ContentStatus, "success" | "warning" | "error" | "neutral"> = {
  draft: "neutral",
  awaiting_approval: "warning",
  approved: "success",
  scheduled: "neutral",
  published: "success",
  failed: "error",
};

export default function PublishingCalendarPage() {
  const {
    contentItems,
    brand,
    canApproveOrPublish,
    scheduleContent,
    cancelSchedule,
    publishNow,
    approveContent,
  } = useWorkspace();

  const [viewMode, setViewMode] = useState<"Weekly" | "Monthly">("Weekly");
  const [platformFilter, setPlatformFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const calendarItems = contentItems.filter(
    (c) =>
      c.status === "scheduled" ||
      c.status === "approved" ||
      c.status === "published" ||
      c.status === "failed"
  );
  const awaitingDrafts = contentItems.filter(
    (c) => c.status === "awaiting_approval"
  );

  const [drawer, setDrawer] = useState<
    null | "post" | "controls" | "awaiting"
  >(null);
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(
    calendarItems[0] ?? null
  );
  const [newDate, setNewDate] = useState("2026-12-02");
  const [newTime, setNewTime] = useState("10:30");
  const [confirmAction, setConfirmAction] = useState<
    null | { type: "reschedule" } | { type: "retry" } | { type: "cancel" }
  >(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const openPostDrawer = (item: ContentItem) => {
    setSelectedItem(item);
    const [d, t] = (item.scheduled_at ?? "2026-12-02T10:30").split("T");
    setNewDate(d || "2026-12-02");
    setNewTime(t?.slice(0, 5) || "10:30");
    setDrawer("post");
  };

  const liveSelected =
    contentItems.find((p) => p.id === selectedItem?.id) ?? calendarItems[0];

  const filteredItems = calendarItems.filter((p) => {
    const okPlatform =
      platformFilter === "All" || p.platform === platformFilter;
    const okStatus = statusFilter === "All" || p.status === statusFilter;
    return okPlatform && okStatus;
  });

  const handleConfirm = () => {
    if (!liveSelected || !confirmAction || isConfirming) return;
    setIsConfirming(true);
    window.setTimeout(async () => {
      if (confirmAction.type === "reschedule") {
        await scheduleContent(liveSelected.id, `${newDate}T${newTime}`);
        setToast(
          `Rescheduled "${liveSelected.title}" to ${newDate} at ${newTime} (${brand.timezone}).`
        );
      } else if (confirmAction.type === "cancel") {
        await cancelSchedule(liveSelected.id);
        setToast(
          `Cancelled schedule for "${liveSelected.title}". Draft preserved.`
        );
      } else {
        await scheduleContent(liveSelected.id, `${newDate}T${newTime}`);
        setToast(`Safe retry queued for "${liveSelected.title}".`);
      }
      setIsConfirming(false);
      setConfirmAction(null);
      setDrawer(null);
    }, 400);
  };

  const thisWeekCount = calendarItems.filter(
    (p) => p.status === "scheduled" || p.status === "approved"
  ).length;
  const publishedCount = calendarItems.filter(
    (p) => p.status === "published"
  ).length;

  const slot1 = calendarItems[0];
  const slot2 = calendarItems[1];
  const slot3 = calendarItems[2];

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="This week"
          value={pad2(thisWeekCount)}
          onClick={() => setDrawer("controls")}
        />
        <KpiCard
          label="Awaiting approval"
          value={pad2(awaitingDrafts.length)}
          onClick={() => setDrawer("awaiting")}
        />
        <KpiCard
          label="Published"
          value={pad2(publishedCount)}
          onClick={() => setDrawer("controls")}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {slot1 && (
          <ActionCard
            title="Monday"
            lines={[
              `${slot1.title}`,
              `Platform: ${slot1.platform} · ${slot1.scheduled_at?.replace("T", " ") ?? "Unscheduled"}`,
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
              `${slot2.title}`,
              `Platform: ${slot2.platform} · ${slot2.scheduled_at?.replace("T", " ") ?? "Unscheduled"}`,
              `Status: ${slot2.status}`,
            ]}
            badge={
              slot2.status === "failed"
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
              `${slot3.title}`,
              `Platform: ${slot3.platform} · ${slot3.scheduled_at?.replace("T", " ") ?? "Unscheduled"}`,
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

      <SlideDrawer
        open={drawer === "awaiting"}
        title="Drafts awaiting approval"
        subtitle="Approve drafts before scheduling on the calendar."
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
                  {draft.platform} · {draft.format} · Updated {draft.updated_at}
                </p>
                {canApproveOrPublish && (
                  <Button
                    size="sm"
                    loading={approvingId === draft.id}
                    loadingText="Approving..."
                    onClick={() => {
                      setApprovingId(draft.id);
                      window.setTimeout(async () => {
                        await approveContent(draft.id);
                        setApprovingId(null);
                        setToast(`Approved "${draft.title}" for scheduling.`);
                        setDrawer(null);
                      }, 350);
                    }}
                  >
                    Approve draft
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </SlideDrawer>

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
                Owner: {liveSelected.author_name}
              </span>
            </div>

            <p className="text-sm text-slate-copy leading-relaxed">
              {liveSelected.body}
            </p>

            {liveSelected.status === "failed" && (
              <div className="p-4 rounded-[12px] bg-[#FDECEC] border border-[#F4C2C2] space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#9E2A2B]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Failed publishing — draft safely preserved
                </div>
                <p className="text-xs text-[#9E2A2B]/90">
                  {liveSelected.failure_reason}
                </p>
                {canApproveOrPublish && (
                  <Button
                    size="sm"
                    onClick={() => setConfirmAction({ type: "retry" })}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Safe retry publish
                  </Button>
                )}
              </div>
            )}

            {canApproveOrPublish && (
              <div className="pt-4 border-t border-border-subtle space-y-3">
                <h3 className="text-sm font-semibold text-forest">
                  Reschedule ({brand.timezone})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cal-date" className="block text-xs font-medium text-forest mb-1">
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
                    <label htmlFor="cal-time" className="block text-xs font-medium text-forest mb-1">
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
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => setConfirmAction({ type: "reschedule" })}
                  >
                    Reschedule post
                  </Button>
                  {liveSelected.status === "scheduled" && (
                    <Button
                      variant="danger"
                      onClick={() => setConfirmAction({ type: "cancel" })}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Cancel schedule
                    </Button>
                  )}
                </div>
                {liveSelected.status === "approved" && (
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={async () => {
                      await publishNow(liveSelected.id);
                      setDrawer(null);
                      setToast(`Published "${liveSelected.title}" now.`);
                    }}
                  >
                    Publish now
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "controls"}
        title="Calendar view & filters"
        subtitle={`Workspace timezone: ${brand.timezone}`}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="cal-view" className="block text-xs font-medium text-forest mb-1">
                View
              </label>
              <select
                id="cal-view"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value as "Weekly" | "Monthly")}
                className="w-full min-h-[38px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest"
              >
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
            <div>
              <label htmlFor="cal-plat" className="block text-xs font-medium text-forest mb-1">
                Platform
              </label>
              <select
                id="cal-plat"
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="w-full min-h-[38px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest"
              >
                <option value="All">All</option>
                <option value="linkedin">linkedin</option>
                <option value="x">x</option>
                <option value="website">website</option>
              </select>
            </div>
            <div>
              <label htmlFor="cal-stat" className="block text-xs font-medium text-forest mb-1">
                Status
              </label>
              <select
                id="cal-stat"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full min-h-[38px] px-2.5 rounded-[10px] border border-border-subtle text-sm text-forest"
              >
                <option value="All">All</option>
                <option value="scheduled">scheduled</option>
                <option value="approved">approved</option>
                <option value="published">published</option>
                <option value="failed">failed</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            {filteredItems.map((post) => (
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
                  <StatusBadge label={post.status} tone={STATUS_TONE[post.status]} />
                </div>
                <p className="text-xs text-muted-copy mt-1">
                  {post.platform} · {post.scheduled_at?.replace("T", " ") ?? "Unscheduled"}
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
            : confirmAction?.type === "cancel"
              ? "Cancel schedule?"
              : "Confirm reschedule"
        }
        description={
          confirmAction?.type === "retry"
            ? `Re-queue "${liveSelected?.title}" from its preserved draft?`
            : confirmAction?.type === "cancel"
              ? `Remove "${liveSelected?.title}" from schedule without deleting the draft?`
              : `Move "${liveSelected?.title}" to ${newDate} at ${newTime} (${brand.timezone})?`
        }
        confirmVariant={confirmAction?.type === "cancel" ? "danger" : "primary"}
        confirmLabel={
          confirmAction?.type === "retry"
            ? "Safe retry"
            : confirmAction?.type === "cancel"
              ? "Cancel schedule"
              : "Confirm reschedule"
        }
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
