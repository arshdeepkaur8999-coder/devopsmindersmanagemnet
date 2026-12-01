"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutDashboard,
  Menu,
  PenSquare,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Content Studio", href: "/content", icon: PenSquare },
  { label: "Publishing Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Market Research", href: "/research", icon: Search },
  { label: "Leads & CRM", href: "/leads", icon: Users },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Integrations & Settings", href: "/settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { brand } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const renderNavLinks = (isCollapsed: boolean) => (
    <nav aria-label="Main navigation" className="flex-1 px-3 py-4 space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(item.href));

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            title={isCollapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={`relative flex items-center gap-3 rounded-[10px] px-3 min-h-[42px] text-sm transition-all duration-150 ease-out ${
              active
                ? "bg-soft-green text-forest font-semibold shadow-2xs"
                : "text-slate-copy hover:bg-offwhite hover:text-forest hover:translate-x-0.5 font-medium"
            } ${isCollapsed ? "justify-center px-2" : ""}`}
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-lemon"
              />
            )}
            <Icon
              className={`w-[18px] h-[18px] shrink-0 ${
                active ? "text-forest" : "text-slate-copy"
              }`}
              aria-hidden="true"
            />
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-offwhite text-forest">
      {/* Desktop & Tablet Sidebar — Light Theme (White surface + Soft Mint active) */}
      <aside
        className={`hidden md:flex flex-col bg-surface border-r border-border-subtle shrink-0 transition-all duration-200 ${
          collapsed ? "w-[76px]" : "w-[252px]"
        }`}
      >
        <div
          className={`h-16 px-4 flex items-center border-b border-border-subtle ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="w-9 h-9 rounded-[10px] bg-white border border-border-subtle p-0.5 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
              <Image
                src="/devopsminders-logo.jpg"
                alt={`${brand.companyName} logo`}
                width={32}
                height={32}
                className="w-full h-full object-contain rounded-[7px]"
                priority
              />
            </div>
            {!collapsed && (
              <div className="leading-tight min-w-0">
                <div className="text-sm font-semibold text-forest tracking-tight truncate">
                  {brand.companyName}
                </div>
                <div className="text-[11px] font-medium text-slate-copy">
                  GrowthOS AI · MVP
                </div>
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-lg text-slate-copy hover:bg-soft-green hover:text-forest cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="px-3 pt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="p-2 rounded-lg text-slate-copy hover:bg-soft-green hover:text-forest cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {renderNavLinks(collapsed)}

        <div className="p-3 border-t border-border-subtle">
          <div
            className={`rounded-[10px] bg-soft-green/70 border border-border-subtle p-3 ${
              collapsed ? "flex justify-center p-2" : ""
            }`}
          >
            {collapsed ? (
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#1B5E3A]"
                title="Approval Guard Active"
              />
            ) : (
              <>
                <div className="flex items-center gap-2 text-xs font-semibold text-forest">
                  <span className="w-2 h-2 rounded-full bg-[#1B5E3A]" />
                  Human Approval Guard
                </div>
                <p className="text-[11px] text-slate-copy mt-1 leading-snug">
                  AI drafts never publish or send outreach without explicit approval.
                </p>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#244735]/30"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] bg-surface border-r border-border-subtle flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-border-subtle">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-[10px] bg-white border border-border-subtle p-0.5 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                  <Image
                    src="/devopsminders-logo.jpg"
                    alt={`${brand.companyName} logo`}
                    width={32}
                    height={32}
                    className="w-full h-full object-contain rounded-[7px]"
                  />
                </div>
                <div className="leading-tight min-w-0">
                  <div className="text-sm font-semibold text-forest truncate">
                    {brand.companyName}
                  </div>
                  <div className="text-[11px] text-slate-copy">GrowthOS AI</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-slate-copy hover:bg-soft-green hover:text-forest cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface border-b border-border-subtle px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-20 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 rounded-lg border border-border-subtle text-forest hover:bg-soft-green cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-copy bg-offwhite border border-border-subtle rounded-full px-2.5 sm:px-3 py-1.5 min-w-0 max-w-full">
              <Clock className="w-3.5 h-3.5 text-forest shrink-0" aria-hidden="true" />
              <span className="truncate">
                <span className="hidden sm:inline">Workspace TZ: </span>
                <span className="sm:hidden">TZ: </span>
                {brand.timezone}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-forest bg-soft-green border border-light-green rounded-full px-3 py-1 whitespace-nowrap">
              Light Theme · MVP v1.0
            </span>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white border border-border-subtle p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                <Image
                  src="/devopsminders-logo.jpg"
                  alt={`${brand.companyName} workspace`}
                  width={28}
                  height={28}
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-semibold text-forest whitespace-nowrap">
                  {brand.companyName} Team
                </div>
                <div className="text-[11px] text-muted-copy whitespace-nowrap">
                  Workspace Admin
                </div>
              </div>
            </div>
          </div>
        </header>

        <main
          key={pathname}
          className="animate-page-in flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 min-w-0 overflow-x-clip"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
