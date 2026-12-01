"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Menu, Search, X } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", title: "Overview" },
  { label: "Content Studio", href: "/content", title: "Content Studio" },
  { label: "Calendar", href: "/calendar", title: "Publishing Calendar" },
  { label: "Market Research", href: "/research", title: "Market Research" },
  { label: "Leads & CRM", href: "/leads", title: "Leads & CRM" },
  { label: "Analytics", href: "/analytics", title: "Analytics" },
  {
    label: "Integrations & Settings",
    href: "/settings",
    title: "Integrations & Brand Settings",
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { brand, isRefreshingData } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [booting, setBooting] = useState(true);
  const [routeTransitioning, setRouteTransitioning] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 450);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const startTimer = window.setTimeout(() => setRouteTransitioning(true), 0);
    const endTimer = window.setTimeout(() => setRouteTransitioning(false), 220);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname]);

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
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center rounded-[10px] px-4 min-h-[42px] text-[15px] transition-colors duration-100 ${
                active
                  ? "bg-[#DFF0E3] text-forest font-semibold"
                  : "text-slate-copy hover:bg-offwhite hover:text-forest font-normal"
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
      {/* Branded App-Open / Refresh Loader */}
      {booting && (
        <div
          role="status"
          aria-label="Loading workspace"
          className="fixed inset-0 z-[70] bg-offwhite flex flex-col items-center justify-center p-6 text-center"
        >
          <div className="w-16 h-16 rounded-[16px] bg-white border border-border-subtle p-1.5 flex items-center justify-center shadow-md mb-4">
            <Image
              src="/devopsminders-logo.jpg"
              alt={`${brand.companyName} logo`}
              width={52}
              height={52}
              className="w-full h-full object-contain rounded-[10px]"
              priority
            />
          </div>
          <div className="text-base font-bold tracking-wide text-forest uppercase">
            {brand.companyName}
          </div>
          <div className="text-xs font-medium text-slate-copy mt-0.5">
            GrowthOS AI · Preparing workspace...
          </div>
          <div className="mt-4 w-48 h-2 rounded-full bg-soft-green border border-border-subtle overflow-hidden">
            <div className="h-full w-2/3 rounded-full bg-lemon border-r-2 border-forest animate-pulse" />
          </div>
        </div>
      )}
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
        <header className="relative h-16 sm:h-[72px] bg-surface border-b border-border-subtle px-3 sm:px-8 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-20 min-w-0">
          {(isRefreshingData || routeTransitioning) && (
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 h-[3px] bg-soft-green overflow-hidden"
            >
              <div className="h-full w-1/2 bg-lemon border-r-2 border-forest animate-pulse" />
            </div>
          )}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 rounded-lg border border-border-subtle text-forest hover:bg-soft-green cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-[18px] sm:text-[26px] font-bold tracking-tight text-forest truncate">
              {currentNav.title}
            </h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm text-slate-copy shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hover:text-forest transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <Search className="w-3.5 h-3.5 sm:hidden" aria-hidden="true" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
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

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-3 sm:px-8 py-5 sm:py-8 min-w-0 overflow-x-clip">
          <div key={pathname} className="animate-route-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Non-shifting floating Updating Data pill */}
      {isRefreshingData && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface border border-light-green shadow-md text-xs font-medium text-forest"
        >
          <Loader2 className="w-3.5 h-3.5 animate-spin text-forest shrink-0" />
          <span>Updating workspace data...</span>
        </div>
      )}

      {/* Floating Help Modal (prevents any page layout jump) */}
      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="GrowthOS AI Help"
          onKeyDown={(e) => {
            if (e.key === "Escape") setHelpOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 bg-[#244735]/25 p-3 sm:p-4"
        >
          <div
            className="fixed inset-0"
            onClick={() => setHelpOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-surface border border-border-subtle rounded-[14px] shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-forest">
                GrowthOS AI Help &amp; Guide
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1.5 rounded-lg text-slate-copy hover:bg-soft-green hover:text-forest cursor-pointer"
                aria-label="Close help"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs sm:text-sm text-slate-copy leading-relaxed">
              <div className="p-3.5 rounded-[10px] bg-soft-green text-forest">
                <strong>Interactive Cards:</strong> Click any Lemon Yellow
                button on a card to open its workspace drawer.
              </div>
              <div className="p-3.5 rounded-[10px] border border-border-subtle">
                <strong className="text-forest">Approval Safety:</strong> All AI
                drafts start as <em>Draft</em> and require explicit human
                approval before publishing or outreach.
              </div>
              <div className="p-3.5 rounded-[10px] border border-border-subtle">
                <strong className="text-forest">Honest Metrics:</strong>{" "}
                Disconnected channels always show <em>Not connected</em> /{" "}
                <em>Not available</em> rather than zero.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Search Modal */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation search"
          onKeyDown={(e) => {
            if (e.key === "Escape") setSearchOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 bg-[#244735]/25 p-3 sm:p-4"
        >
          <div
            className="fixed inset-0"
            onClick={() => setSearchOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-surface border border-border-subtle rounded-[14px] shadow-xl overflow-hidden">
            <div className="p-3 border-b border-border-subtle flex items-center gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-muted-copy absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search pages (e.g. Content, Leads, Analytics)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-[10px] border border-border-subtle bg-offwhite/70 text-sm text-forest placeholder:text-muted-copy"
                />
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 rounded-lg text-slate-copy hover:bg-soft-green hover:text-forest cursor-pointer shrink-0"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="p-2 max-h-72 overflow-y-auto space-y-0.5">
              {filteredNav.length === 0 ? (
                <li className="px-3 py-4 text-center text-xs text-muted-copy">
                  No matching screens found for &ldquo;{searchQuery}&rdquo;
                </li>
              ) : (
                filteredNav.map((item) => (
                  <li key={item.href}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery("");
                        router.push(item.href);
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-[8px] text-sm text-forest hover:bg-soft-green cursor-pointer transition-colors flex items-center justify-between"
                    >
                      <span className="font-medium">{item.label}</span>
                      <span className="text-[11px] text-muted-copy">
                        {item.href}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
