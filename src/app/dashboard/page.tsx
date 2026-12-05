"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button, Card, KpiCard, StatusBadge } from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

const pad2 = (n: number) => String(n).padStart(2, "0");

export default function DashboardPage() {
  const { contentItems, leads, analyticsProviders, activity, dashboardSummary } =
    useWorkspace();

  const postsThisMonthCount = dashboardSummary
    ? dashboardSummary.posts.scheduled +
      dashboardSummary.posts.approved +
      dashboardSummary.posts.published +
      dashboardSummary.posts.failed
    : contentItems.filter(
        (c) =>
          c.status === "scheduled" ||
          c.status === "published" ||
          c.status === "approved" ||
          c.status === "failed"
      ).length;
  const draftsInReview = contentItems.filter(
    (c) => c.status === "draft" || c.status === "awaiting_approval"
  );
  const qualifiedLeads = leads.filter(
    (l) => l.status === "qualified" || l.status === "proposal" || l.status === "won"
  );
  const overdueLeads = leads.filter((l) => l.overdue);
  const totalLeadsCount = dashboardSummary?.leads.total ?? leads.length;
  const overdueLeadsCount =
    dashboardSummary?.leads.overdue_follow_ups ?? overdueLeads.length;
  const failedPosts = contentItems.filter((c) => c.status === "failed");

  const connectedEnquiries = analyticsProviders
    .filter((p) => p.connected)
    .reduce((sum, p) => sum + (p.enquiries ?? 0), 0);

  return (
    <div className="space-y-6">
      {/* 3 Clean KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Posts this month"
          value={pad2(postsThisMonthCount)}
          caption="Scheduled, approved & published"
          href="/calendar"
        />
        <KpiCard
          label="Qualified leads"
          value={pad2(qualifiedLeads.length)}
          caption={`${totalLeadsCount} total active leads`}
          href="/leads"
        />
        <KpiCard
          label="Follow-ups due"
          value={pad2(overdueLeadsCount)}
          caption={`${connectedEnquiries} verified enquiries this month`}
          href="/leads"
        />
      </section>

      {/* Clean 2-Column Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Actionable Priorities */}
        <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-forest">
              Needs your attention
            </h2>
            <Link href="/content">
              <Button size="sm">New AI draft</Button>
            </Link>
          </div>

          <div className="space-y-3">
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
                    Safe retry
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
                    {draft.platform} · Updated {draft.updated_at}
                  </p>
                </div>
                <Link href="/content">
                  <Button size="sm" variant="secondary">
                    Open draft
                  </Button>
                </Link>
              </div>
            ))}

            {overdueLeads.length === 0 &&
              failedPosts.length === 0 &&
              draftsInReview.length === 0 && (
                <div className="p-4 rounded-[12px] bg-soft-green text-sm text-forest flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  All priorities are up to date.
                </div>
              )}
          </div>
        </Card>

        {/* Right: Recent Activity */}
        <Card className="lg:col-span-5 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-forest">Recent activity</h2>
            <span className="text-xs text-muted-copy">Live log</span>
          </div>

          <ul className="divide-y divide-border-subtle">
            {activity.slice(0, 6).map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-medium text-forest">{item.text}</p>
                <p className="text-xs text-muted-copy mt-0.5">{item.meta}</p>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}
