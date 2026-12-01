"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Inbox,
  Loader2,
  ShieldAlert,
  X,
} from "lucide-react";
import type { ScreenStateMode, StatusTone } from "@/lib/types";

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  disabled,
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
  loading?: boolean;
  loadingText?: string;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 font-medium rounded-[10px] transition-all duration-150 ease-out hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:scale-100";
  const sizes =
    size === "sm" ? "min-h-[36px] px-3.5 text-sm" : "min-h-[42px] px-4 text-sm";
  const variants = {
    primary:
      "bg-lemon text-forest hover:bg-lemon-hover border border-[#c7dc37] font-semibold shadow-xs hover:shadow-sm",
    secondary:
      "bg-surface text-forest hover:bg-soft-green border border-border-subtle shadow-2xs hover:shadow-xs",
    danger:
      "bg-[#FDECEC] text-[#9E2A2B] hover:bg-[#fbdada] border border-[#F4C2C2]",
    ghost: "bg-transparent text-slate-copy hover:bg-soft-green hover:text-forest",
  };

  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${base} ${sizes} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>{loadingText ?? "Processing..."}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`bg-surface border border-border-subtle rounded-[14px] transition-all duration-200 ease-out hover:border-[#C9E6CF] hover:shadow-[0_4px_16px_rgba(36,71,53,0.05)] ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: StatusTone;
}) {
  const styles: Record<StatusTone, string> = {
    success:
      "bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-[var(--status-success-border)]",
    warning:
      "bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]",
    error:
      "bg-[var(--status-error-bg)] text-[var(--status-error-text)] border-[var(--status-error-border)]",
    neutral:
      "bg-[var(--status-neutral-bg)] text-[var(--status-neutral-text)] border-[var(--status-neutral-border)]",
  };

  const dots: Record<StatusTone, string> = {
    success: "bg-[#1B5E3A]",
    warning: "bg-[#B7791F]",
    error: "bg-[#9E2A2B]",
    neutral: "bg-[#617168]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border whitespace-nowrap shrink-0 ${styles[tone]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dots[tone]}`} aria-hidden="true" />
      {label}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  caption,
  href,
  tone,
}: {
  label: string;
  value: string;
  caption: string;
  href?: string;
  tone?: StatusTone;
}) {
  const inner = (
    <Card className="p-4 sm:p-5 h-full min-w-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#BFE6C7] hover:shadow-[0_6px_20px_rgba(36,71,53,0.08)] flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2 min-w-0">
        <span className="text-xs sm:text-sm font-medium text-slate-copy break-words min-w-0">
          {label}
        </span>
        {tone && (
          <StatusBadge
            label={
              tone === "success"
                ? "Healthy"
                : tone === "warning"
                  ? "Attention"
                  : tone === "error"
                    ? "Action Needed"
                    : "Synced"
            }
            tone={tone}
          />
        )}
      </div>
      <div className="min-w-0">
        <div className="text-2xl sm:text-[28px] lg:text-3xl font-semibold tracking-tight text-forest break-words leading-tight">
          {value}
        </div>
        <p className="text-xs text-muted-copy mt-1 break-words">{caption}</p>
      </div>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block rounded-[14px]">
        {inner}
      </Link>
    );
  }
  return inner;
}

export function PageHeader({
  title,
  description,
  actions,
  stateMode,
  onStateModeChange,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
  stateMode?: ScreenStateMode;
  onStateModeChange?: (mode: ScreenStateMode) => void;
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between pb-5 sm:pb-6 border-b border-border-subtle min-w-0">
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl sm:text-[28px] lg:text-[32px] font-semibold tracking-tight text-forest leading-tight break-words">
          {title}
        </h1>
        <p className="text-sm sm:text-[15px] text-slate-copy mt-1.5 max-w-2xl leading-relaxed break-words">
          {description}
        </p>
      </div>
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 shrink-0">
        {stateMode && onStateModeChange && (
          <label className="inline-flex items-center justify-between sm:justify-start gap-2 text-xs text-slate-copy bg-surface border border-border-subtle rounded-[10px] px-3 min-h-[42px]">
            <span className="font-medium shrink-0">Preview state:</span>
            <select
              aria-label="Preview screen state"
              value={stateMode}
              onChange={(e) => onStateModeChange(e.target.value as ScreenStateMode)}
              className="bg-transparent text-forest font-medium focus:outline-none cursor-pointer"
            >
              <option value="ready">Live Data</option>
              <option value="loading">Loading</option>
              <option value="empty">Empty</option>
              <option value="error">Error</option>
              <option value="permission-denied">No Access</option>
            </select>
          </label>
        )}
        {actions}
      </div>
    </div>
  );
}

export function StatePanel({
  mode,
  title,
  message,
  actionLabel,
  onAction,
}: {
  mode: Exclude<ScreenStateMode, "ready">;
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  if (mode === "loading") {
    return (
      <Card className="p-10 flex flex-col items-center justify-center text-center gap-3">
        <Loader2 className="w-7 h-7 text-forest animate-spin" aria-hidden="true" />
        <p className="text-base font-semibold text-forest">
          {title ?? "Loading workspace data..."}
        </p>
        <p className="text-sm text-slate-copy max-w-md">
          {message ?? "Fetching the latest records from your connected services."}
        </p>
      </Card>
    );
  }

  if (mode === "empty") {
    return (
      <Card className="p-10 flex flex-col items-center justify-center text-center gap-3">
        <div className="w-11 h-11 rounded-full bg-soft-green flex items-center justify-center text-forest">
          <Inbox className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="text-base font-semibold text-forest">
          {title ?? "Nothing here yet"}
        </p>
        <p className="text-sm text-slate-copy max-w-md">
          {message ?? "Create your first item to get started in this module."}
        </p>
        {actionLabel && onAction && (
          <Button onClick={onAction} className="mt-1">
            {actionLabel}
          </Button>
        )}
      </Card>
    );
  }

  if (mode === "permission-denied") {
    return (
      <Card className="p-10 flex flex-col items-center justify-center text-center gap-3">
        <div className="w-11 h-11 rounded-full bg-[#FEF6E6] flex items-center justify-center text-[#8A5300]">
          <ShieldAlert className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="text-base font-semibold text-forest">
          {title ?? "Workspace permission required"}
        </p>
        <p className="text-sm text-slate-copy max-w-md">
          {message ??
            "Your current role does not have access to this module. Contact your workspace administrator to request access."}
        </p>
        {actionLabel && onAction && (
          <Button variant="secondary" onClick={onAction} className="mt-1">
            {actionLabel}
          </Button>
        )}
      </Card>
    );
  }

  return (
    <Card className="p-10 flex flex-col items-center justify-center text-center gap-3 border-[#F4C2C2]">
      <div className="w-11 h-11 rounded-full bg-[#FDECEC] flex items-center justify-center text-[#9E2A2B]">
        <AlertCircle className="w-5 h-5" aria-hidden="true" />
      </div>
      <p className="text-base font-semibold text-forest">
        {title ?? "Unable to load this view"}
      </p>
      <p className="text-sm text-slate-copy max-w-md">
        {message ??
          "We could not reach the backend API. Your local drafts are safe — please try again."}
      </p>
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </Card>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  confirmVariant = "primary",
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmVariant?: "primary" | "danger";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#244735]/30 p-4 backdrop-blur-[1px]"
    >
      <Card className="animate-modal-in w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4 min-w-0">
          <h2
            id="confirm-modal-title"
            className="text-base sm:text-lg font-semibold text-forest break-words min-w-0"
          >
            {title}
          </h2>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="p-1 rounded-md text-slate-copy hover:bg-soft-green hover:text-forest cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-slate-copy mt-2 leading-relaxed break-words">
          {description}
        </p>
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <Button
            variant="secondary"
            className="w-full sm:w-auto"
            disabled={loading}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            variant={confirmVariant}
            className="w-full sm:w-auto"
            loading={loading}
            loadingText="Processing..."
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function ToastBanner({
  message,
  tone = "success",
  onDismiss,
}: {
  message: string | null;
  tone?: StatusTone;
  onDismiss: () => void;
}) {
  if (!message) return null;
  const styles: Record<StatusTone, string> = {
    success: "bg-[#E8F6EC] border-[#BFE6C7] text-[#1B5E3A]",
    warning: "bg-[#FEF6E6] border-[#F5D99B] text-[#8A5300]",
    error: "bg-[#FDECEC] border-[#F4C2C2] text-[#9E2A2B]",
    neutral: "bg-soft-green border-border-subtle text-forest",
  };
  return (
    <div
      role="status"
      className={`animate-toast-in flex items-start sm:items-center justify-between gap-3 px-4 py-3 rounded-[10px] border text-sm font-medium min-w-0 ${styles[tone]}`}
    >
      <span className="break-words min-w-0">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
