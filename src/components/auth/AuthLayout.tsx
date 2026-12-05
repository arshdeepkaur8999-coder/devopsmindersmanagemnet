"use client";

import React from "react";
import Image from "next/image";
import { CheckCircle2, ShieldCheck } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const HIGHLIGHTS = [
  "Multi-tenant workspaces with Owner, Admin, Editor & Viewer roles",
  "AI-assisted content & outreach that stay drafts until approved",
  "Market research, publishing calendar & CRM pipeline in one place",
];

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F9F5] via-[#EEF6EF] to-[#E3EFE6] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-[20px] overflow-hidden border border-border-subtle bg-surface shadow-[0_18px_48px_-24px_rgba(36,71,53,0.18)]">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 bg-forest text-white p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-lemon/10 pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-56 h-56 rounded-full bg-light-green/10 pointer-events-none" />

          <div className="relative space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-[12px] bg-white p-1 flex items-center justify-center shrink-0 shadow-sm">
                <Image
                  src="/devopsminders-logo.jpg"
                  alt="DevOpsMinders"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain rounded-[8px]"
                  priority
                />
              </div>
              <div>
                <div className="text-base font-bold tracking-tight text-white">
                  GrowthOS AI
                </div>
                <div className="text-xs text-light-green/90">
                  by DevOpsMinders
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-lemon text-[11px] font-semibold tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5" />
                Enterprise Growth Workspace
              </span>
              <h2 className="text-2xl font-bold leading-snug text-white">
                Turn market signals into approved campaigns and qualified leads.
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                Built for B2B teams that want speed from AI without losing human
                control over brand voice and customer outreach.
              </p>
            </div>
          </div>

          <ul className="relative hidden lg:space-y-3 lg:block pt-4 border-t border-white/15">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-xs text-white/85 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-lemon shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-surface">
          <div className="w-full max-w-md mx-auto space-y-6">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight text-forest">
                {title}
              </h1>
              <p className="text-sm text-slate-copy">{subtitle}</p>
            </div>

            {children}

            {footer && (
              <div className="pt-5 border-t border-border-subtle">{footer}</div>
            )}
          </div>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-copy">
        © {new Date().getFullYear()} DevOpsMinders · GrowthOS AI
      </p>
    </div>
  );
}
