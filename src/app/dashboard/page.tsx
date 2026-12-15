"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Plug,
  Radar,
  Sparkles,
  Target,
  UserPlus,
  Users,
} from "lucide-react";
import { Button, Card, KpiCard, StatusBadge } from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

const pad2 = (n: number) => String(n).padStart(2, "0");

function formatTimestamp(raw?: string | null) {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function DashboardPage() {
  const {
    user,
    activeWorkspace,
    role,
    canEdit,
    contentItems,
    leads,
    products,
    goals,
    opportunities,
    agents,
    todayPlan,
    businessProfile,
    updateGrowthAction,
    integrations,
    brand,
    activity,
    dashboardSummary,
    dashboardPriorities,
  } = useWorkspace();

  const draftsCount = dashboardSummary
    ? dashboardSummary.posts.drafts + dashboardSummary.posts.awaiting_approval
    : contentItems.filter(
        (c) => c.status === "draft" || c.status === "awaiting_approval"
      ).length;

  const scheduledCount = dashboardSummary
    ? dashboardSummary.posts.scheduled
    : contentItems.filter((c) => c.status === "scheduled").length;

  const qualifiedLeads = leads.filter(
    (l) => l.status === "qualified" || l.status === "proposal" || l.status === "won"
  );
  const qualifiedLeadsCount =
    dashboardSummary?.leads.qualified ?? qualifiedLeads.length;

  const totalLeadsCount = dashboardSummary
    ? Math.max(
        leads.length,
        dashboardSummary.leads.new + dashboardSummary.leads.qualified
      )
    : leads.length;

  const overdueLeads = leads.filter((l) => l.overdue);
  const overdueLeadsCount =
    dashboardSummary?.leads.follow_ups_due ?? overdueLeads.length;

  const failedPosts = contentItems.filter((c) => c.status === "failed");
  const draftsInReview = contentItems.filter(
    (c) => c.status === "draft" || c.status === "awaiting_approval"
  );

  const connectedIntegrations = integrations.filter(
    (i) => i.status === "connected"
  ).length;
  const socialStatus =
    dashboardSummary?.social_metrics.status === "connected" ||
    connectedIntegrations > 0
      ? `${connectedIntegrations || 1} channel connected`
      : "No channels connected yet";

  const hasUrgentItems =
    dashboardPriorities.length > 0 ||
    overdueLeads.length > 0 ||
    failedPosts.length > 0 ||
    draftsInReview.length > 0;

  const setupSteps = [
    {
      label: "Configure Brand Profile",
      done: Boolean(brand.audience || brand.tone || brand.website),
      href: "/settings",
    },
    {
      label: "Add first Product",
      done: products.length > 0,
      href: "/products",
    },
    {
      label: "Create Content or Lead",
      done: contentItems.length > 0 || leads.length > 0,
      href: "/content",
    },
  ];
  const completedSteps = setupSteps.filter((s) => s.done).length;

  return (
    <div className="space-y-6">
      {/* 2.0 Bento Hero: Goal + Quick Actions + AI Crew */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-8 p-5 sm:p-6 bg-gradient-to-br from-surface via-surface to-soft-green/60 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-forest">
                  Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
                </h2>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-soft-green border border-light-green text-forest capitalize">
                  {activeWorkspace.name} · {role}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-copy">
                <span className="inline-flex items-center gap-1 font-medium text-forest">
                  <Target className="w-3.5 h-3.5 text-forest" />
                  Goal:
                </span>
                <span className="truncate max-w-md font-medium text-forest">
                  {goals[0]?.title || businessProfile?.goal || "Set your goal to get a daily plan"}
                </span>
                <Link
                  href="/onboarding"
                  className="text-[11px] font-semibold text-forest underline hover:opacity-80"
                >
                  {goals.length > 0 || businessProfile?.goal ? "Edit goal" : "Set goal"}
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                size="sm"
                onClick={() => window.dispatchEvent(new CustomEvent("open-growthos-chat"))}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ask AI
              </Button>
              {canEdit && (
                <>
                  <Link href="/content">
                    <Button size="sm" variant="secondary">
                      + New draft
                    </Button>
                  </Link>
                  <Link href="/leads">
                    <Button size="sm" variant="secondary">
                      <UserPlus className="w-3.5 h-3.5" />
                      Add lead
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-border-subtle/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-copy">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                <strong className="text-forest">{opportunities.length}</strong> opportunities
              </span>
              <span>·</span>
              <span>
                <strong className="text-forest">{overdueLeadsCount}</strong> follow-ups due
              </span>
              <span>·</span>
              <span>
                <strong className="text-forest">{draftsCount}</strong> drafts
              </span>
            </div>
            <Link
              href="/opportunities"
              className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
            >
              <Radar className="w-3.5 h-3.5" />
              Open Radar →
            </Link>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 bg-[#EDE9FE]/60 border-[#DDD6FE] flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-white border border-[#DDD6FE] text-forest flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-forest">Your AI Crew</p>
              <p className="text-xs text-slate-copy mt-0.5 leading-relaxed">
                {agents.length > 0
                  ? `${agents.filter((a) => a.available).length} live workflow(s) connected — drafts always wait for your review.`
                  : "Waiting for /api/v1/agents backend deployment — Studio, Products & CRM are live."}
              </p>
            </div>
          </div>
          <Link href="/agents" className="w-full">
            <Button size="sm" variant="secondary" className="w-full justify-between">
              <span>Open AI Team</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>
      </section>

      {(todayPlan?.actions?.length ?? 0) > 0 && todayPlan && (
        <Card className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-forest">
                Today&apos;s Growth Plan ({todayPlan.actions.length} tasks)
              </h2>
              <p className="text-xs text-muted-copy">
                Goal-prioritised actions with evidence
              </p>
            </div>
            <StatusBadge label={todayPlan.status} tone="success" />
          </div>
          <div className="space-y-2">
            {todayPlan.actions.slice(0, 5).map((act, idx) => (
              <div
                key={act.id}
                className="p-3 rounded-[10px] border border-border-subtle bg-offwhite/60 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-forest">
                    {idx + 1}. {act.title || act.type.replace(/_/g, " ")}
                  </p>
                  <p className="text-[11px] text-slate-copy mt-0.5">{act.reason}</p>
                </div>
                {canEdit && act.status === "pending" && (
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        void updateGrowthAction(todayPlan.id, act.id, "completed")
                      }
                    >
                      Done
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        void updateGrowthAction(todayPlan.id, act.id, "snoozed")
                      }
                    >
                      Snooze
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        void updateGrowthAction(todayPlan.id, act.id, "dismissed")
                      }
                    >
                      Dismiss
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 4 Clean KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <KpiCard
          label="Drafts & awaiting review"
          value={pad2(draftsCount)}
          caption="Content waiting for approval"
          icon={<FileText className="w-4 h-4 text-forest" />}
          href="/content"
        />
        <KpiCard
          label="Scheduled posts"
          value={pad2(scheduledCount)}
          caption={socialStatus}
          icon={<Calendar className="w-4 h-4 text-forest" />}
          href="/calendar"
        />
        <KpiCard
          label="Qualified leads"
          value={pad2(qualifiedLeadsCount)}
          caption={`${totalLeadsCount} total leads in pipeline`}
          icon={<Users className="w-4 h-4 text-forest" />}
          href="/leads"
        />
        <KpiCard
          label="Follow-ups due"
          value={pad2(overdueLeadsCount)}
          caption="Leads needing outreach today"
          icon={<Clock className="w-4 h-4 text-forest" />}
          href="/leads"
        />
      </section>

      {completedSteps < setupSteps.length && (
        <Card className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-forest">
                Workspace Quick Setup ({completedSteps}/{setupSteps.length} completed)
              </h2>
              <p className="text-xs text-muted-copy">
                Complete these steps to get the most out of {activeWorkspace.name}
              </p>
            </div>
            <div className="w-28 h-2 rounded-full bg-offwhite border border-border-subtle overflow-hidden">
              <div
                className="h-full bg-forest transition-all duration-300"
                style={{ width: `${Math.round((completedSteps / setupSteps.length) * 100)}%` }}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {setupSteps.map((step) => (
              <Link
                key={step.label}
                href={step.href}
                className={`p-3 rounded-[10px] border flex items-center justify-between gap-2 transition-colors ${
                  step.done
                    ? "bg-soft-green/60 border-light-green text-forest"
                    : "bg-offwhite/60 border-border-subtle hover:border-forest text-forest"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      step.done ? "text-forest" : "text-muted-copy"
                    }`}
                  />
                  <span className="text-xs font-semibold truncate">
                    {step.label}
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-muted-copy" />
              </Link>
            ))}
          </div>
        </Card>
      )}

      {/* 2-Column Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Priorities & Setup Guide */}
        <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-forest">
                Needs your attention
              </h2>
              <p className="text-xs text-muted-copy">
                Pending approvals, follow-ups, and workspace setup
              </p>
            </div>
            <Link
              href="/content"
              className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
            >
              Open studio
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {dashboardPriorities.map((p) => {
              const targetHref =
                p.entity_type === "lead"
                  ? "/leads"
                  : p.entity_type === "research"
                    ? "/research"
                    : "/content";

              return (
                <div
                  key={`${p.entity_type}-${p.entity_id}`}
                  className="p-4 rounded-[12px] border border-border-subtle bg-offwhite/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        label={p.priority}
                        tone={p.priority === "high" ? "warning" : "neutral"}
                      />
                      <span className="text-sm font-semibold text-forest truncate">
                        {p.title}
                      </span>
                    </div>
                    <p className="text-xs text-muted-copy capitalize">
                      {p.type.replace(/_/g, " ")}
                    </p>
                  </div>
                  <Link href={targetHref}>
                    <Button size="sm" variant="secondary">
                      Review
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              );
            })}

            {overdueLeads.map((lead) => (
              <div
                key={lead.id}
                className="p-4 rounded-[12px] border border-[#F4C2C2] bg-[#FDECEC]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-forest">
                    <AlertTriangle className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                    <span className="truncate">
                      Overdue follow-up: {lead.contact_name} ({lead.company})
                    </span>
                  </div>
                  <p className="text-xs text-slate-copy mt-0.5">
                    Due {lead.next_follow_up_at} · Owner: {lead.owner_name}
                  </p>
                </div>
                <Link href="/leads">
                  <Button size="sm" variant="secondary">
                    Review
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            ))}

            {failedPosts.map((post) => (
              <div
                key={post.id}
                className="p-4 rounded-[12px] border border-[#F5D99B] bg-[#FEF6E6]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <StatusBadge label="failed" tone="error" />
                    <span className="text-sm font-semibold text-forest truncate">
                      {post.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-copy mt-1">
                    {post.failure_reason}
                  </p>
                </div>
                <Link href="/calendar">
                  <Button size="sm" variant="secondary">
                    Retry safely
                  </Button>
                </Link>
              </div>
            ))}

            {draftsInReview.slice(0, 3).map((draft) => (
              <div
                key={draft.id}
                className="p-4 rounded-[12px] border border-border-subtle bg-offwhite/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={draft.status}
                      tone={
                        draft.status === "awaiting_approval"
                          ? "warning"
                          : "neutral"
                      }
                    />
                    <span className="text-sm font-semibold text-forest truncate">
                      {draft.title}
                    </span>
                  </div>
                  <p className="text-xs text-muted-copy mt-1">
                    {draft.platform} · Updated {formatTimestamp(draft.updated_at)}
                  </p>
                </div>
                <Link href="/content">
                  <Button size="sm" variant="secondary">
                    Open draft
                  </Button>
                </Link>
              </div>
            ))}

            {!hasUrgentItems && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-[12px] bg-soft-green border border-light-green text-sm text-forest flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#1B5E3A]" />
                  <span>All current priorities are up to date.</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <Link
                    href="/settings"
                    className="p-3.5 rounded-[12px] border border-border-subtle hover:border-light-green hover:bg-offwhite/70 transition-colors flex items-start gap-3"
                  >
                    <Plug className="w-4 h-4 text-forest mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-forest">
                        {connectedIntegrations > 0
                          ? `${connectedIntegrations} integration(s) active`
                          : "Connect channels"}
                      </div>
                      <p className="text-xs text-muted-copy mt-0.5">
                        Link LinkedIn, Instagram, or GA4 in Settings
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/settings"
                    className="p-3.5 rounded-[12px] border border-border-subtle hover:border-light-green hover:bg-offwhite/70 transition-colors flex items-start gap-3"
                  >
                    <FileText className="w-4 h-4 text-forest mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-forest">
                        {brand.website ? "Brand profile configured" : "Set brand voice"}
                      </div>
                      <p className="text-xs text-muted-copy mt-0.5">
                        Define audience, tone &amp; default CTA for AI
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Right: Recent Activity */}
        <Card className="lg:col-span-5 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-forest">
                Recent activity
              </h2>
              <p className="text-xs text-muted-copy">
                Workspace audit &amp; team updates
              </p>
            </div>
            <StatusBadge label="Live" tone="success" />
          </div>

          {activity.length === 0 ? (
            <div className="p-6 rounded-[12px] border border-dashed border-border-subtle text-center space-y-2">
              <Clock className="w-5 h-5 text-muted-copy mx-auto" />
              <p className="text-sm font-medium text-forest">
                No activity recorded yet
              </p>
              <p className="text-xs text-muted-copy">
                Actions like creating drafts, running research, or inviting
                members will appear here.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {activity.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="p-3 rounded-[11px] border border-border-subtle bg-white shadow-2xs flex items-start gap-2.5"
                >
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-[#112A22] mt-1.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-forest leading-snug">
                      {item.text}
                    </p>
                    <p className="text-xs text-muted-copy mt-0.5">{item.meta}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}
