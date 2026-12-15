"use client";

import React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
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
    "inline-flex items-center justify-center gap-2 font-semibold rounded-[10px] transition-all duration-150 ease-out hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:scale-100";
  const sizes =
    size === "sm"
      ? "min-h-[36px] px-4 text-xs"
      : "min-h-[40px] px-5 text-sm";
  const variants = {
    primary:
      "bg-lemon text-forest hover:bg-lemon-hover border border-[#cbe03b] shadow-2xs hover:shadow-sm",
    secondary:
      "bg-surface text-forest hover:bg-soft-green border border-border-subtle font-medium",
    danger:
      "bg-[#FDECEC] text-[#9E2A2B] hover:bg-[#fbdada] border border-[#F4C2C2]",
    ghost:
      "bg-transparent text-slate-copy hover:bg-soft-green hover:text-forest font-medium",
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

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border whitespace-nowrap shrink-0 ${styles[tone]}`}
    >
      {label}
    </span>
  );
}

/** Exact wireframe KPI card: slate label, soft-lemon top-right accent square, big forest number, muted caption */
export function KpiCard({
  label,
  value,
  caption = "Current workspace",
  icon,
  href,
  onClick,
}: {
  label: string;
  value: string;
  caption?: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
}) {
  const inner = (
    <Card className="p-5 h-full min-w-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#BFE6C7] hover:shadow-[0_6px_18px_rgba(36,71,53,0.07)] flex flex-col justify-between gap-2">
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-slate-copy break-words">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="w-8 h-8 rounded-[9px] bg-[#EEF5D4] border border-[#DCE8B4] text-forest flex items-center justify-center shrink-0"
        >
          {icon ?? <ArrowUpRight className="w-3.5 h-3.5 text-forest/75" />}
        </span>
      </div>
      <div>
        <div className="text-[30px] sm:text-[34px] font-bold tracking-tight text-forest leading-tight break-words">
          {value}
        </div>
        <p className="text-xs text-muted-copy mt-1">{caption}</p>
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
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block w-full text-left rounded-[14px] cursor-pointer"
      >
        {inner}
      </button>
    );
  }
  return inner;
}

/** Exact wireframe 2x2 Action Card: Forest heading, concise lines, bottom-right Lemon Yellow button */
export function ActionCard({
  title,
  lines,
  actionLabel,
  onAction,
  href,
  badge,
}: {
  title: string;
  lines: string[];
  actionLabel: string;
  onAction?: () => void;
  href?: string;
  badge?: { label: string; tone?: StatusTone };
}) {
  return (
    <Card className="p-5 sm:p-6 flex flex-col justify-between min-h-[175px] sm:min-h-[210px] gap-5 sm:gap-6 min-w-0">
      <div className="space-y-2.5 sm:space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] sm:text-[19px] font-semibold text-forest tracking-tight break-words">
            {title}
          </h2>
          {badge && <StatusBadge label={badge.label} tone={badge.tone} />}
        </div>
        <ul className="space-y-1.5 sm:space-y-2 text-sm text-slate-copy leading-relaxed">
          {lines.map((line, idx) => (
            <li key={idx} className="break-words">
              {line}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex sm:justify-end">
        {href ? (
          <Link href={href} className="w-full sm:w-auto">
            <Button size="sm" className="w-full sm:w-auto min-w-[118px]">
              {actionLabel}
            </Button>
          </Link>
        ) : (
          <Button
            size="sm"
            className="w-full sm:w-auto min-w-[118px]"
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        )}
      </div>
    </Card>
  );
}

/** Clean Slide-Over Drawer so main screens stay minimal while full interactive flows work smoothly */
export function SlideDrawer({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  const drawer = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex justify-end bg-[#244735]/25"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="animate-drawer-in relative z-10 w-full max-w-full sm:max-w-xl bg-surface border-l border-border-subtle h-full flex flex-col shadow-xl">
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-border-subtle flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-forest break-words">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-copy mt-0.5 break-words">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="p-1.5 rounded-lg text-slate-copy hover:bg-soft-green hover:text-forest cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">{children}</div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(drawer, document.body)
    : drawer;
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
      <Card className="p-10 flex flex-col items-center justify-center text-center gap-3.5 bg-gradient-to-b from-surface to-offwhite/60">
        <div className="w-11 h-11 rounded-[12px] bg-[#EEF5D4] border border-[#CBE03B] flex items-center justify-center shadow-2xs">
          <Loader2 className="w-5 h-5 text-forest animate-spin" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-semibold text-forest">
            {title ?? "Loading workspace data..."}
          </p>
          <p className="text-sm text-slate-copy max-w-md">
            {message ?? "Fetching the latest records from your workspace."}
          </p>
        </div>
        <div className="w-40 h-1.5 rounded-full bg-soft-green border border-border-subtle overflow-hidden">
          <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#244735] to-[#D9EF45] animate-loader-slide" />
        </div>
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
          {message ?? "Create your first item to get started."}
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
            "Your current role does not have access to this module."}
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
        {message ?? "Please try again."}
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

  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#244735]/30 p-4"
    >
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-lg">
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

  return typeof document !== "undefined"
    ? createPortal(modal, document.body)
    : modal;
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
