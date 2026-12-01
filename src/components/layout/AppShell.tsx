"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", title: "Overview" },
  { label: "Content Studio", href: "/content", title: "Content Studio" },
  { label: "Calendar", href: "/calendar", title: "Publishing Calendar" },
  { label: "Market Research", href: "/research", title: "Market Research" },
  { label: "Leads & CRM", href: "/leads", title: "Leads & CRM" },
  { label: "Analytics", href: "/analytics", title: "Analytics" },
  {
    label: "Integrations",
    href: "/settings",
    title: "Integrations & Brand Settings",
  },
  {
    label: "Brand Settings",
    href: "/settings#brand",
    title: "Integrations & Brand Settings",
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { brand } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const currentNav =
    NAV_ITEMS.find((item) => item.href === pathname) ?? NAV_ITEMS[0];

  const filteredNav = NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-surface">
      {/* Brand Header matching wireframe */}
      <div className="px-6 pt-6 pb-5">
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-[10px] bg-white border border-border-subtle p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
            <Image
              src="/devopsminders-logo.jpg"
              alt={`${brand.companyName} logo`}
              width={36}
              height={36}
              className="w-full h-full object-contain rounded-[7px]"
              priority
            />
          </div>
          <span className="text-sm font-bold tracking-wide text-forest uppercase truncate">
            {brand.companyName}
          </span>
        </Link>
        <div className="mt-3 text-[11px] font-semibold tracking-wider text-forest uppercase">
          GROWTHOS AI
        </div>
      </div>

      {/* Clean text navigation matching wireframe */}
      <nav aria-label="Main navigation" className="flex-1 px-4 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const isBrandLink = item.href === "/settings#brand";
          const active = !isBrandLink && pathname === item.href;

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center rounded-[10px] px-4 min-h-[42px] text-[15px] transition-all duration-150 ${
                active
                  ? "bg-[#DFF0E3] text-forest font-semibold"
                  : "text-slate-copy hover:bg-offwhite hover:text-forest hover:translate-x-0.5 font-normal"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 bottom-1.5 w-[4px] rounded-full bg-forest"
                />
              )}
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Simple bottom workspace pill matching wireframe */}
      <div className="p-4">
        <div className="rounded-[10px] bg-soft-green px-4 py-3 text-xs font-medium text-forest truncate">
          Workspace: {brand.companyName}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-offwhite text-forest">
      {/* Desktop Sidebar — Clean White Surface */}
      <aside className="hidden md:flex flex-col w-[248px] bg-surface border-r border-border-subtle shrink-0">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#244735]/30"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] max-w-[85vw] bg-surface border-r border-border-subtle h-full">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-5 right-4 p-1.5 rounded-lg text-slate-copy hover:bg-soft-green hover:text-forest cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Minimal Top Bar matching wireframe: Page Title left, Search / Help / AK right */}
        <header className="h-[72px] bg-surface border-b border-border-subtle px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 rounded-lg border border-border-subtle text-forest hover:bg-soft-green cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-[22px] sm:text-[28px] font-bold tracking-tight text-forest truncate">
              {currentNav.title}
            </h1>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 text-sm text-slate-copy shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hover:text-forest transition-colors cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen((v) => !v)}
              className="hover:text-forest transition-colors cursor-pointer"
            >
              Help
            </button>
            <Link
              href="/settings"
              title={`${brand.companyName} Workspace`}
              className="font-semibold text-forest hover:opacity-80 transition-opacity"
            >
              AK
            </Link>
          </div>
        </header>

        {/* Optional Help Popover */}
        {helpOpen && (
          <div className="bg-soft-green border-b border-border-subtle px-4 sm:px-8 py-3 flex items-center justify-between gap-3 text-xs text-forest">
            <span>
              <strong>GrowthOS AI Quick Tip:</strong> Click any Lemon Yellow
              button on a card to open its workspace drawer. All AI drafts
              require human approval before publishing.
            </span>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
              aria-label="Dismiss help"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <main
          key={pathname}
          className="animate-page-in flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-8 py-6 sm:py-8 min-w-0 overflow-x-clip"
        >
          {children}
        </main>
      </div>

      {/* Quick Search Modal */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation search"
          className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-[#244735]/25 p-4 backdrop-blur-[1px]"
        >
          <div
            className="fixed inset-0"
            onClick={() => setSearchOpen(false)}
            aria-hidden="true"
          />
          <div className="animate-modal-in relative z-10 w-full max-w-md bg-surface border border-border-subtle rounded-[14px] shadow-xl overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border-subtle">
              <Search className="w-4 h-4 text-muted-copy shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Jump to a screen (e.g. Content, Leads, Analytics)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm text-forest bg-transparent border-0 focus:outline-none focus:shadow-none hover:shadow-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-slate-copy hover:text-forest cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="p-2 max-h-72 overflow-y-auto">
              {filteredNav.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                      router.push(item.href);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-[8px] text-sm text-forest hover:bg-soft-green cursor-pointer transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
