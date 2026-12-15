"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Clock, RefreshCw, Trash2 } from "lucide-react";
import {
  Button,
  Card,
  ConfirmModal,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { ContentItem, ContentStatus } from "@/lib/api-types";

const STATUS_TONE: Record<
  ContentStatus,
  "success" | "warning" | "error" | "neutral"
> = {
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
    activeWorkspace,
    brand,
    canApproveOrPublish,
    scheduleContent,
    cancelSchedule,
    publishNow,
  } = useWorkspace();

  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const calendarItems = contentItems.filter(
    (c) =>
      c.status === "scheduled" ||
      c.status === "approved" ||
      c.status === "published" ||
      c.status === "failed"
  );

  const [selectedId, setSelectedId] = useState<string>(calendarItems[0]?.id ?? "");
  const [newDate, setNewDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newTime, setNewTime] = useState("10:30");
  const [confirmAction, setConfirmAction] = useState<
    null | { type: "reschedule" } | { type: "retry" } | { type: "cancel" }
  >(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isPublishingNow, setIsPublishingNow] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const filteredItems = calendarItems.filter((p) => {
    const okPlat = platformFilter === "all" || p.platform === platformFilter;
    const okStat = statusFilter === "all" || p.status === statusFilter;
    return okPlat && okStat;
  });

  const liveSelected =
    contentItems.find((p) => p.id === selectedId) ?? filteredItems[0] ?? null;

  const selectItem = (item: ContentItem) => {
    setSelectedId(item.id);
    const todayIso = new Date().toISOString().slice(0, 10);
    const [d, t] = (item.scheduled_at ?? `${todayIso}T10:30`).split("T");
    setNewDate(d || todayIso);
    setNewTime(t?.slice(0, 5) || "10:30");
  };

  const handleConfirm = async () => {
    if (!liveSelected || !confirmAction || isConfirming) return;
    setErrorToast(null);
    setIsConfirming(true);
    try {
      if (confirmAction.type === "reschedule") {
        await scheduleContent(liveSelected.id, `${newDate}T${newTime}`);
        setToast(
          `Scheduled "${liveSelected.title}" for ${newDate} at ${newTime}.`
        );
      } else if (confirmAction.type === "cancel") {
        await cancelSchedule(liveSelected.id);
        setToast(`Cancelled schedule for "${liveSelected.title}". Draft preserved.`);
      } else {
        await scheduleContent(liveSelected.id, `${newDate}T${newTime}`);
        setToast(`Safe retry queued for "${liveSelected.title}".`);
      }
      setConfirmAction(null);
    } catch (err) {
      setConfirmAction(null);
      setErrorToast(
        err instanceof Error ? err.message : "Unable to update schedule."
      );
    } finally {
      setIsConfirming(false);
    }
  };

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
        <Link
          href="/content"
          className="px-3 py-1.5 rounded-[8px] text-slate-copy hover:text-forest text-xs font-medium transition-colors"
        >
          Drafts &amp; Studio ({contentItems.length})
        </Link>
        <span className="px-3 py-1.5 rounded-[8px] bg-soft-green text-forest text-xs font-semibold">
          Publishing Calendar
        </span>
      </div>

      {/* Clean Filters & Timezone Bar */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
          >
            <option value="all">All platforms</option>
            <option value="linkedin">linkedin</option>
            <option value="instagram">instagram</option>
            <option value="facebook">facebook</option>
            <option value="website">website</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
          >
            <option value="all">All statuses</option>
            <option value="scheduled">scheduled</option>
            <option value="approved">approved</option>
            <option value="published">published</option>
            <option value="failed">failed</option>
          </select>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-forest bg-soft-green border border-light-green px-3 py-1.5 rounded-full">
          <Clock className="w-3.5 h-3.5" />
          TZ: {brand.timezone}
        </span>
      </Card>

      {/* Clean 2-Column Schedule + Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-4 space-y-2.5 min-w-0">
          {filteredItems.length === 0 ? (
            <p className="text-sm text-slate-copy p-4">
              No scheduled posts match these filters.
            </p>
          ) : (
            filteredItems.map((item) => {
              const active = item.id === liveSelected?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectItem(item)}
                  className={`w-full text-left p-4 rounded-[12px] border transition-colors cursor-pointer ${
                    active
                      ? "bg-soft-green border-light-green"
                      : "bg-surface border-border-subtle hover:bg-offwhite"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-forest">
                      {item.title}
                    </span>
                    <StatusBadge
                      label={item.status}
                      tone={STATUS_TONE[item.status]}
                    />
                  </div>
                  <p className="text-xs text-muted-copy mt-1">
                    {item.platform} ·{" "}
                    {item.scheduled_at?.replace("T", " ") ?? "Ready to schedule"}
                  </p>
                </button>
              );
            })
          )}
        </Card>

        <Card className="lg:col-span-5 p-5 sm:p-6 space-y-5 min-w-0">
          {liveSelected ? (
            <>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-subtle">
                <StatusBadge
                  label={liveSelected.status}
                  tone={STATUS_TONE[liveSelected.status]}
                />
                <span className="text-xs text-muted-copy capitalize">
                  {liveSelected.author_name
                    ? `${liveSelected.platform} · ${liveSelected.author_name}`
                    : `${liveSelected.platform} · ${liveSelected.format.replace(/_/g, " ")}`}
                </span>
              </div>

              <div className="p-4 rounded-[12px] border border-border-subtle bg-white shadow-2xs space-y-2.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-copy">
                  Post Preview
                </p>
                <h2 className="text-lg font-bold text-forest tracking-tight leading-snug">
                  {liveSelected.title}
                </h2>
                <p className="text-[13.5px] text-[#3B4A43] leading-[1.6] whitespace-pre-line break-words">
                  {liveSelected.body}
                </p>
              </div>

              {liveSelected.status === "failed" && (
                <div className="p-4 rounded-[12px] bg-[#FDECEC] border border-[#F4C2C2] space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#9E2A2B]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Publishing failed — draft preserved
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
                      Safe retry
                    </Button>
                  )}
                </div>
              )}

              {canApproveOrPublish && (
                <div className="pt-4 border-t border-border-subtle space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-copy">
                    Schedule / Reschedule ({brand.timezone || activeWorkspace.timezone || "UTC"})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      aria-label="Schedule date"
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                    />
                    <input
                      aria-label="Schedule time"
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => setConfirmAction({ type: "reschedule" })}
                    >
                      Reschedule
                    </Button>
                    {liveSelected.status === "scheduled" && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setConfirmAction({ type: "cancel" })}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Cancel
                      </Button>
                    )}
                  </div>
                  {/* Temporarily commented out until social OAuth accounts are connected
                  {liveSelected.status === "approved" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="w-full"
                      loading={isPublishingNow}
                      loadingText="Publishing..."
                      onClick={async () => {
                        setErrorToast(null);
                        setIsPublishingNow(true);
                        try {
                          await publishNow(liveSelected.id);
                          setToast(`Queued "${liveSelected.title}" for publishing.`);
                        } catch (err) {
                          setErrorToast(
                            err instanceof Error
                              ? err.message
                              : "Unable to publish post."
                          );
                        } finally {
                          setIsPublishingNow(false);
                        }
                      }}
                    >
                      Publish now
                    </Button>
                  )}
                  */}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-copy">Select a post to manage its schedule.</p>
          )}
        </Card>
      </div>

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
