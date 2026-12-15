"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";

interface WorkspaceLoaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  stage?: "auth" | "workspace" | "ready";
  fullScreen?: boolean;
  fadingOut?: boolean;
  showSignInFallback?: boolean;
}

const STAGES: { key: "auth" | "workspace" | "ready"; label: string }[] = [
  { key: "auth", label: "Session" },
  { key: "workspace", label: "Workspace" },
  { key: "ready", label: "Ready" },
];

export function WorkspaceLoader({
  title = "Preparing your workspace",
  subtitle = "Syncing products, pipeline & AI workflows...",
  workspaceName = "GrowthOS AI",
  stage = "auth",
  fullScreen = true,
  fadingOut = false,
  showSignInFallback = false,
}: WorkspaceLoaderProps) {
  const [takingLong, setTakingLong] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setTakingLong(true), 4500);
    return () => window.clearTimeout(timer);
  }, []);

  const activeIdx = STAGES.findIndex((s) => s.key === stage);

  return (
    <div
      role="status"
      aria-label={title}
      className={`${
        fullScreen ? "min-h-screen" : "min-h-[65vh]"
      } relative overflow-hidden bg-gradient-to-br from-[#F7F9F5] via-[#EEF6EF]/80 to-[#F7F9F5] flex flex-col items-center justify-center p-5 text-center transition-opacity duration-250 ${
        fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="absolute w-72 h-72 rounded-full bg-[#D9EF45]/20 blur-3xl -top-16 -right-12 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute w-80 h-80 rounded-full bg-[#BFE6C7]/35 blur-3xl -bottom-20 -left-16 pointer-events-none"
      />

      <div className="relative w-full max-w-[380px] rounded-[22px] bg-surface/95 border border-border-subtle shadow-[0_22px_55px_-22px_rgba(36,71,53,0.18)] p-6 sm:p-7 space-y-5 animate-modal-in">
        {/* Brand Logo with Lime Halo */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-1.5 rounded-[18px] bg-gradient-to-tr from-[#D9EF45]/70 via-[#BFE6C7]/50 to-[#244735]/20 blur-[2px] animate-pulse"
            />
            <div className="relative w-14 h-14 rounded-[15px] bg-white border border-border-subtle p-1.5 flex items-center justify-center shadow-sm">
              <Image
                src="/devopsminders-logo.jpg"
                alt={`${workspaceName} logo`}
                width={44}
                height={44}
                className="w-full h-full object-contain rounded-[10px]"
                priority
              />
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-soft-green border border-light-green text-[11px] font-bold tracking-wider text-forest uppercase">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#244735] opacity-40" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-lemon border border-forest" />
            </span>
            {workspaceName}
          </span>
        </div>

        {/* Copy */}
        <div className="space-y-1">
          <h2 className="text-base sm:text-[17px] font-bold tracking-tight text-forest">
            {title}
          </h2>
          <p className="text-xs text-slate-copy leading-relaxed">{subtitle}</p>
        </div>

        {/* Smooth Sliding Progress Track */}
        <div className="space-y-3">
          <div className="w-full h-2 rounded-full bg-soft-green border border-border-subtle overflow-hidden">
            <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#244735] via-[#244735] to-[#D9EF45] animate-loader-slide" />
          </div>

          {/* 3-Step Micro Progress */}
          <div className="flex items-center justify-center gap-2 text-[11px]">
            {STAGES.map((item, idx) => {
              const isDone = idx < activeIdx;
              const isActive = idx === activeIdx;
              return (
                <span
                  key={item.key}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border transition-colors ${
                    isActive
                      ? "bg-[#EEF5D4] border-[#CBE03B] text-forest font-semibold"
                      : isDone
                        ? "bg-soft-green border-light-green text-forest font-medium"
                        : "bg-offwhite border-border-subtle text-muted-copy"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isActive
                        ? "bg-forest animate-pulse"
                        : isDone
                          ? "bg-[#1B5E3A]"
                          : "bg-muted-copy/50"
                    }`}
                  />
                  {item.label}
                </span>
              );
            })}
          </div>
        </div>

        {/* Render Cold-Start / Auth Fallback Hint */}
        {(takingLong || showSignInFallback) && (
          <div className="pt-3 border-t border-border-subtle space-y-2 text-[11px] text-slate-copy">
            {takingLong && (
              <p className="inline-flex items-center justify-center gap-1.5 text-slate-copy">
                <Sparkles className="w-3 h-3 text-forest shrink-0" />
                <span>Backend server may be waking up — hang tight.</span>
              </p>
            )}
            {showSignInFallback && (
              <div>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-3 py-1.5 rounded-[9px] bg-soft-green border border-light-green text-xs font-semibold text-forest hover:bg-lemon transition-colors"
                >
                  Go to Sign in →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
