"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bot,
  ChevronsUpDown,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MoreHorizontal,
  Package,
  Plus,
  Radar,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { WorkspaceLoader } from "@/components/ui/WorkspaceLoader";
import { GrowthOSChatbot } from "@/components/chat/GrowthOSChatbot";
import { useWorkspace } from "@/context/WorkspaceContext";

const NAV_ITEMS = [
  { label: "Home", href: "/dashboard", title: "Home · Growth Overview" },
  { label: "Discover", href: "/opportunities", title: "Discover · Opportunity Radar" },
  { label: "AI Team", href: "/agents", title: "AI Team · Growth Workflows" },
  { label: "Create", href: "/content", title: "Create · Content Studio" },
  { label: "Products", href: "/products", title: "Product Catalog & Intent" },
  { label: "Pipeline", href: "/leads", title: "Pipeline · Leads & CRM" },
  { label: "Growth", href: "/analytics", title: "Growth Analytics" },
  {
    label: "Settings",
    href: "/settings",
    title: "Integrations & Brand Settings",
  },
];

const EXTRA_ROUTES = [
  { label: "Calendar", href: "/calendar", title: "Create · Publishing Calendar", parent: "/content" },
  { label: "Market Research", href: "/research", title: "Discover · Market Research", parent: "/opportunities" },
  { label: "Onboarding", href: "/onboarding", title: "Smart Onboarding & Goals", parent: "/settings" },
];

const ALL_SEARCHABLE_ROUTES = [...NAV_ITEMS, ...EXTRA_ROUTES];

const NAV_ICONS: Record<string, React.ReactNode> = {
  "/dashboard": <LayoutDashboard className="w-4 h-4 shrink-0" />,
  "/opportunities": <Radar className="w-4 h-4 shrink-0" />,
  "/agents": <Bot className="w-4 h-4 shrink-0" />,
  "/content": <FileText className="w-4 h-4 shrink-0" />,
  "/products": <Package className="w-4 h-4 shrink-0" />,
  "/leads": <Users className="w-4 h-4 shrink-0" />,
  "/analytics": <BarChart3 className="w-4 h-4 shrink-0" />,
  "/settings": <Settings className="w-4 h-4 shrink-0" />,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    authReady,
    workspaces,
    activeWorkspace,
    role,
    backendMode,
    brand,
    isRefreshingData,
    switchWorkspace,
    createWorkspace,
    logout,
  } = useWorkspace();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [newWsOpen, setNewWsOpen] = useState(false);
  const [newWsName, setNewWsName] = useState("");
  const [newWsTz, setNewWsTz] = useState("Asia/Kolkata");
  const [isCreatingWs, setIsCreatingWs] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [booting, setBooting] = useState(true);
  const [bootFading, setBootFading] = useState(false);
  const [routeTransitioning, setRouteTransitioning] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setBootFading(true), 280);
    const doneTimer = window.setTimeout(() => setBooting(false), 540);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    const startTimer = window.setTimeout(() => setRouteTransitioning(true), 0);
    const endTimer = window.setTimeout(() => setRouteTransitioning(false), 220);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname]);

  const isAuthRoute =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verify-email";

  useEffect(() => {
    if (!isAuthRoute && backendMode === "live" && authReady && !user) {
      router.replace("/login");
    } else if (
      (pathname === "/login" || pathname === "/register") &&
      backendMode === "live" &&
      authReady &&
      user
    ) {
      router.replace("/dashboard");
    }
  }, [isAuthRoute, pathname, backendMode, authReady, user, router]);

  // Auth routes render without the workspace sidebar/header
  if (isAuthRoute) {
    return <>{children}</>;
  }

  // Never render protected workspace DOM before session is verified in live mode
  if (backendMode === "live" && (!authReady || !user)) {
    const redirectingToLogin = authReady && !user;
    return (
      <WorkspaceLoader
        title={
          redirectingToLogin
            ? "Taking you to sign in..."
            : "Verifying workspace session..."
        }
        subtitle={
          redirectingToLogin
            ? "Sign in with your team account to open GrowthOS AI."
            : "Checking your session and loading workspace permissions."
        }
        workspaceName={activeWorkspace.name || "GrowthOS AI"}
        stage={redirectingToLogin ? "auth" : "workspace"}
        showSignInFallback={redirectingToLogin}
      />
    );
  }

  const currentNav =
    ALL_SEARCHABLE_ROUTES.find((item) => item.href === pathname) ?? NAV_ITEMS[0];

  const filteredNav = ALL_SEARCHABLE_ROUTES.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const initials = (user?.name ?? "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-surface">
      {/* Brand Header */}
      <div className="px-6 pt-6 pb-5">
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-[10px] bg-white border border-border-subtle p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
            <Image
              src="/devopsminders-logo.jpg"
              alt={`${brand.company_name} logo`}
              width={36}
              height={36}
              className="w-full h-full object-contain rounded-[7px]"
              priority
            />
          </div>
          <span className="text-sm font-bold tracking-wide text-forest uppercase truncate">
            {activeWorkspace.name}
          </span>
        </Link>
        <div className="mt-3 flex items-center justify-between text-[11px] font-semibold tracking-wider text-forest uppercase">
          <span>GROWTHOS AI</span>
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-soft-green text-forest capitalize">
            {role}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="flex-1 min-h-0 overflow-y-auto px-3 py-1 space-y-1"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href)) ||
            EXTRA_ROUTES.some((r) => r.href === pathname && r.parent === item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-2.5 rounded-[10px] px-3.5 min-h-[38px] text-[14px] transition-colors duration-100 ${
                active
                  ? "bg-[#DFF0E3] text-forest font-semibold"
                  : "text-slate-copy hover:bg-offwhite hover:text-forest font-medium"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 bottom-1.5 w-[3.5px] rounded-full bg-forest"
                />
              )}
              <span className={active ? "text-forest" : "text-slate-copy/80"}>
                {NAV_ICONS[item.href]}
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Multi-Tenant Workspace Switcher */}
      <div className="p-3.5 space-y-2 border-t border-border-subtle shrink-0 bg-surface">
        <div className="flex items-center justify-between">
          <label
            htmlFor="workspace-switcher"
            className="block text-[11px] font-semibold text-slate-copy uppercase tracking-wide"
          >
            Active Workspace
          </label>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setNewWsOpen(true);
            }}
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-forest hover:underline cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            New
          </button>
        </div>
        <div className="relative">
          <select
            id="workspace-switcher"
            value={activeWorkspace.id}
            onChange={(e) => switchWorkspace(e.target.value)}
            className="w-full appearance-none rounded-[10px] bg-soft-green border border-light-green px-3.5 py-2.5 pr-8 text-xs font-semibold text-forest cursor-pointer"
          >
            {workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name} ({ws.role})
              </option>
            ))}
          </select>
          <ChevronsUpDown
            className="w-3.5 h-3.5 text-forest absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
        </div>
        <div className="text-[11px] text-muted-copy flex items-center justify-between gap-2 px-1">
          <span className="capitalize">Plan: {activeWorkspace.plan}</span>
          <span className="truncate">{activeWorkspace.timezone}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-offwhite text-forest">
      {/* Branded App-Open / Refresh Loader */}
      {booting && (
        <div
          className={`fixed inset-0 z-[70] ${
            bootFading ? "pointer-events-none" : ""
          }`}
        >
          <WorkspaceLoader
            title={`Opening ${activeWorkspace.name}`}
            subtitle="Loading your radar, content studio, and CRM pipeline..."
            workspaceName="GrowthOS AI"
            stage="ready"
            fadingOut={bootFading}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[244px] bg-surface border-r border-border-subtle shrink-0 sticky top-0 h-[100dvh] overflow-hidden">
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
          <aside className="relative z-10 w-[260px] max-w-[85vw] bg-surface border-r border-border-subtle h-[100dvh] overflow-hidden flex flex-col">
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

          <div className="relative flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search pages"
              className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-[10px] border border-border-subtle bg-offwhite/70 hover:border-forest text-xs font-medium text-slate-copy hover:text-forest transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-surface border border-border-subtle rounded text-muted-copy">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="GrowthOS AI Help"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] border border-border-subtle bg-surface hover:bg-offwhite hover:border-forest text-xs font-medium text-slate-copy hover:text-forest transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Help</span>
            </button>
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              aria-label="Account menu"
              title={`${user?.name ?? "Account"} · ${activeWorkspace.name}`}
              className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-border-subtle bg-surface hover:border-forest transition-all cursor-pointer shrink-0 shadow-2xs"
            >
              <span className="w-7 h-7 rounded-full bg-[#112A22] text-[#D4F358] text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </span>
              <span className="hidden sm:flex flex-col items-start leading-tight max-w-[120px]">
                <span className="text-xs font-semibold text-forest truncate w-full text-left">
                  {user?.name ?? "Account"}
                </span>
                <span className="text-[10px] text-muted-copy truncate w-full text-left">
                  {activeWorkspace.name}
                </span>
              </span>
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setUserMenuOpen(false)}
                  aria-hidden="true"
                />
                <div
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setUserMenuOpen(false);
                  }}
                  className="absolute right-0 top-12 w-60 bg-surface border border-border-subtle rounded-[12px] shadow-lg p-3 space-y-2.5 z-30"
                >
                <div className="pb-2 border-b border-border-subtle">
                  <div className="text-sm font-semibold text-forest truncate">
                    {user?.name ?? "Guest"}
                  </div>
                  <div className="text-xs text-muted-copy truncate">
                    {user?.email ?? "Not signed in"}
                  </div>
                  <div className="text-[11px] text-forest mt-1">
                    Role: <strong className="capitalize">{role}</strong> ·{" "}
                    {activeWorkspace.name}
                  </div>
                </div>
                <Link
                  href="/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="block px-2.5 py-2 rounded-[8px] text-xs font-medium text-forest hover:bg-soft-green"
                >
                  Integrations, Brand &amp; Members
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setUserMenuOpen(false);
                    await logout();
                    router.push("/login");
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-[8px] text-xs font-medium text-[#9E2A2B] hover:bg-[#FDECEC] flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-3 sm:px-8 pt-5 sm:pt-8 pb-24 md:pb-10 min-w-0 overflow-x-clip">
          <div key={pathname} className="animate-route-enter">
            {children}
          </div>
        </main>
      </div>

      {/* 2.0 Mobile Bottom Navigation (< 768px) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border-subtle px-1 py-1.5 grid grid-cols-5 gap-1 shadow-[0_-4px_20px_rgba(17,42,34,0.06)]"
      >
        {[
          { label: "Home", href: "/dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
          { label: "Discover", href: "/opportunities", icon: <Radar className="w-4 h-4" /> },
          { label: "Create", href: "/content", icon: <FileText className="w-4 h-4" /> },
          { label: "Pipeline", href: "/leads", icon: <Users className="w-4 h-4" /> },
        ].map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-[8px] text-[10.5px] font-medium transition-colors ${
                active
                  ? "text-forest bg-soft-green font-semibold"
                  : "text-slate-copy"
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 py-1 rounded-[8px] text-[10.5px] font-medium text-slate-copy cursor-pointer"
        >
          <MoreHorizontal className="w-4 h-4" />
          <span>More</span>
        </button>
      </nav>

      {/* Non-shifting floating Updating Data pill */}
      {isRefreshingData && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface border border-light-green shadow-md text-xs font-medium text-forest"
        >
          <Loader2 className="w-3.5 h-3.5 animate-spin text-forest shrink-0" />
          <span>Syncing workspace data...</span>
        </div>
      )}

      {/* Floating Help Modal */}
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
          <div className="relative z-10 w-full max-w-2xl max-h-[84dvh] bg-surface border border-border-subtle rounded-[16px] shadow-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-4 bg-gradient-to-r from-[#112A22] to-[#1A3B30] text-white flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="text-base font-semibold">
                  GrowthOS AI — Complete User Guide
                </h2>
                <p className="text-[11.5px] text-white/75 mt-0.5">
                  Active Workspace: {activeWorkspace.name} · Role: {role}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1.5 rounded-lg text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Close help"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto text-xs sm:text-[13px] text-slate-copy leading-relaxed">
              {/* Step-by-step Workflow */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-forest">
                  Step-by-Step Workflow
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3.5 rounded-[12px] bg-soft-green/70 border border-light-green space-y-1">
                    <p className="font-semibold text-forest">1. Configure Brand Profile</p>
                    <p className="text-xs text-forest/85">
                      Go to Settings → Brand Profile to set your company voice, target audience, services, and CTA.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-[12px] bg-offwhite border border-border-subtle space-y-1">
                    <p className="font-semibold text-forest">2. Add Products &amp; Pixel</p>
                    <p className="text-xs">
                      Add SKUs, selling price + MRP (% OFF badge), photos, and copy your workspace tracking pixel.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-[12px] bg-offwhite border border-border-subtle space-y-1">
                    <p className="font-semibold text-forest">3. Create &amp; Approve Content</p>
                    <p className="text-xs">
                      Draft posts for LinkedIn, Instagram, Facebook, or Website → Submit for Approval → Approve → Schedule.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-[12px] bg-offwhite border border-border-subtle space-y-1">
                    <p className="font-semibold text-forest">4. Track Leads &amp; Follow-ups</p>
                    <p className="text-xs">
                      Add prospects in Leads &amp; CRM, move pipeline stages, and log call/email activities.
                    </p>
                  </div>
                </div>
              </div>

              {/* All Modules */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-forest">
                  What Each Page Does (Click to Open)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { label: "Overview", href: "/dashboard", desc: "Live KPIs, tasks & recent activity" },
                    { label: "Products", href: "/products", desc: "Manage catalog, MRP offers & pixel" },
                    { label: "Content Studio", href: "/content", desc: "Create, edit & approve posts" },
                    { label: "Calendar", href: "/calendar", desc: "Schedule & manage post timings" },
                    { label: "Market Research", href: "/research", desc: "View market insights & briefs" },
                    { label: "Leads & CRM", href: "/leads", desc: "Track buyers, stages & follow-ups" },
                    { label: "Analytics", href: "/analytics", desc: "Channel reach & conversion reports" },
                    { label: "Integrations & Settings", href: "/settings", desc: "Brand profile, team & connections" },
                  ].map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setHelpOpen(false);
                        router.push(item.href);
                      }}
                      className="p-2.5 rounded-[10px] border border-border-subtle bg-surface hover:border-forest hover:bg-offwhite text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-forest truncate">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-slate-copy truncate mt-0.5">
                        {item.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Roles & Tips */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-[12px] border border-border-subtle space-y-1">
                  <p className="font-semibold text-forest">Multi-Tenant Roles</p>
                  <p className="text-xs">
                    <strong>Owner / Admin:</strong> Approve posts, manage settings &amp; team.{" "}
                    <strong>Editor:</strong> Create/edit drafts, products &amp; leads.{" "}
                    <strong>Viewer:</strong> Read-only access.
                  </p>
                </div>
                <div className="p-3.5 rounded-[12px] border border-border-subtle space-y-1">
                  <p className="font-semibold text-forest">Shortcuts &amp; Assistant</p>
                  <p className="text-xs">
                    Press <strong>Search (⌘K)</strong> to jump between pages fast, or open{" "}
                    <strong>Chat with GrowthOS AI</strong> at the bottom-right for instant help.
                  </p>
                </div>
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

      {/* Create New Tenant Workspace Modal */}
      {newWsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create workspace"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#244735]/25 p-4"
        >
          <div
            className="fixed inset-0"
            onClick={() => setNewWsOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-sm bg-surface border border-border-subtle rounded-[14px] shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-forest">
                Create new workspace
              </h2>
              <button
                type="button"
                onClick={() => setNewWsOpen(false)}
                className="p-1 text-slate-copy hover:text-forest cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newWsName.trim() || isCreatingWs) return;
                setIsCreatingWs(true);
                try {
                  await createWorkspace(newWsName.trim(), newWsTz);
                  setNewWsName("");
                  setNewWsOpen(false);
                } finally {
                  setIsCreatingWs(false);
                }
              }}
              className="space-y-3"
            >
              <div>
                <label htmlFor="nw-name" className="block text-xs font-medium text-forest mb-1">
                  Workspace / Client name
                </label>
                <input
                  id="nw-name"
                  type="text"
                  required
                  placeholder="e.g. Northstar AI"
                  value={newWsName}
                  onChange={(e) => setNewWsName(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                />
              </div>
              <div>
                <label htmlFor="nw-tz" className="block text-xs font-medium text-forest mb-1">
                  Timezone
                </label>
                <select
                  id="nw-tz"
                  value={newWsTz}
                  onChange={(e) => setNewWsTz(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York (ET)</option>
                  <option value="Europe/London">Europe/London (GMT/BST)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isCreatingWs}
                  onClick={() => setNewWsOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  loading={isCreatingWs}
                  loadingText="Creating..."
                >
                  Create workspace
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      <GrowthOSChatbot />
    </div>
  );
}
