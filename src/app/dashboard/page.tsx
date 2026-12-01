"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FileText,
  PenSquare,
  Search,
  Users,
} from "lucide-react";
import {
  Button,
  Card,
  KpiCard,
  PageHeader,
  StatePanel,
  StatusBadge,
} from "@/components/ui/Primitives";
import {
  INITIAL_CALENDAR_POSTS,
  INITIAL_DRAFTS,
  INITIAL_LEADS,
} from "@/lib/mock-data";
import type { ScreenStateMode } from "@/lib/types";

export default function DashboardPage() {
  const [stateMode, setStateMode] = useState<ScreenStateMode>("ready");

  const draftsAwaitingApproval = INITIAL_DRAFTS.filter(
    (d) => d.status === "In Review" || d.status === "Draft"
  );
  const overdueLeads = INITIAL_LEADS.filter((l) => l.overdue);
  const failedPosts = INITIAL_CALENDAR_POSTS.filter(
    (p) => p.status === "Failed"
  );
  const scheduledPosts = INITIAL_CALENDAR_POSTS.filter(
    (p) => p.status === "Scheduled"
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Daily priorities, items awaiting human approval, overdue follow-ups, and real-time workspace metrics."
        stateMode={stateMode}
        onStateModeChange={setStateMode}
        actions={
          <Link href="/content">
            <Button>
              <PenSquare className="w-4 h-4" />
              New Content Draft
            </Button>
          </Link>
        }
      />

      {stateMode !== "ready" ? (
        <StatePanel
          mode={stateMode}
          title={
            stateMode === "empty"
              ? "Your workspace overview is clear"
              : undefined
          }
          message={
            stateMode === "empty"
              ? "No drafts, scheduled posts, or leads have been created yet. Start by generating your first draft in Content Studio."
              : undefined
          }
          actionLabel={stateMode === "empty" ? "Open Content Studio" : "Return to Live Data"}
          onAction={() => setStateMode("ready")}
        />
      ) : (
        <>
          {/* KPI Row: 3 per row desktop, 2 tablet, 1 mobile */}
          <section
            aria-label="Key performance indicators"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            <KpiCard
              label="Drafts Awaiting Approval"
              value={String(draftsAwaitingApproval.length)}
              caption="Click to review drafts in Content Studio"
              href="/content"
              tone="warning"
            />
            <KpiCard
              label="Scheduled Posts (Next 14 Days)"
              value={String(scheduledPosts.length)}
              caption="1 failed post preserved for safe retry"
              href="/calendar"
              tone={failedPosts.length > 0 ? "error" : "success"}
            />
            <KpiCard
              label="Active Qualified Leads"
              value={String(INITIAL_LEADS.length)}
              caption={`${overdueLeads.length} overdue follow-up needs attention`}
              href="/leads"
              tone={overdueLeads.length > 0 ? "warning" : "success"}
            />
          </section>

          {/* Quick Actions */}
          <Card className="p-5">
            <h2 className="text-lg font-semibold text-forest">Quick Actions</h2>
            <p className="text-xs text-slate-copy mt-0.5">
              Jump directly into the relevant module to create, review, or schedule work.
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Link href="/content">
                <Button variant="secondary" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <PenSquare className="w-4 h-4 text-forest" />
                    Draft Content
                  </span>
                  <ArrowRight className="w-4 h-4 text-muted-copy" />
                </Button>
              </Link>
              <Link href="/calendar">
                <Button variant="secondary" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-forest" />
                    Review Calendar
                  </span>
                  <ArrowRight className="w-4 h-4 text-muted-copy" />
                </Button>
              </Link>
              <Link href="/research">
                <Button variant="secondary" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Search className="w-4 h-4 text-forest" />
                    Run Research
                  </span>
                  <ArrowRight className="w-4 h-4 text-muted-copy" />
                </Button>
              </Link>
              <Link href="/leads">
                <Button variant="secondary" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Users className="w-4 h-4 text-forest" />
                    Follow Up Leads
                  </span>
                  <ArrowRight className="w-4 h-4 text-muted-copy" />
                </Button>
              </Link>
            </div>
          </Card>

          {/* Two-column priority workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tasks Needing Attention */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-forest">
                  Needs Your Attention
                </h2>
                <StatusBadge
                  label={`${overdueLeads.length + failedPosts.length + 1} priority items`}
                  tone="warning"
                />
              </div>

              <div className="space-y-3">
                {/* Overdue Follow-up */}
                {overdueLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-4 rounded-[12px] border border-[#F4C2C2] bg-[#FDECEC]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <AlertTriangle
                          className="w-4 h-4 text-[#9E2A2B] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-forest">
                          Overdue follow-up: {lead.name} ({lead.company})
                        </span>
                      </div>
                      <p className="text-xs text-slate-copy">
                        Due {lead.nextFollowUp} · Owner: {lead.owner}
                      </p>
                    </div>
                    <Link href="/leads">
                      <Button size="sm" variant="secondary">
                        Review Lead
                      </Button>
                    </Link>
                  </div>
                ))}

                {/* Failed Publish */}
                {failedPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 rounded-[12px] border border-[#F5D99B] bg-[#FEF6E6]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <StatusBadge label="Publish Failed" tone="error" />
                        <span className="text-sm font-semibold text-forest">
                          {post.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-copy">
                        {post.failureReason}
                      </p>
                    </div>
                    <Link href="/calendar">
                      <Button size="sm" variant="secondary">
                        Safe Retry
                      </Button>
                    </Link>
                  </div>
                ))}

                {/* Draft Awaiting Approval */}
                {draftsAwaitingApproval.slice(0, 2).map((draft) => (
                  <div
                    key={draft.id}
                    className="p-4 rounded-[12px] border border-border-subtle bg-offwhite/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <StatusBadge
                          label={draft.status}
                          tone={draft.status === "In Review" ? "warning" : "neutral"}
                        />
                        <span className="text-sm font-semibold text-forest">
                          {draft.title}
                        </span>
                      </div>
                      <p className="text-xs text-muted-copy">
                        {draft.platform} · Updated {draft.updatedAt}
                      </p>
                    </div>
                    <Link href="/content">
                      <Button size="sm" variant="secondary">
                        Open Draft
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent Workspace Activity */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-forest">
                  Recent Activity
                </h2>
                <span className="text-xs text-muted-copy">Last 48 hours</span>
              </div>

              <ul className="divide-y divide-border-subtle">
                <li className="py-3 flex items-start gap-3">
                  <div className="mt-0.5 w-8 h-8 rounded-full bg-soft-green flex items-center justify-center text-forest shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-forest font-medium">
                      Approved LinkedIn post &ldquo;5 CI/CD Bottlenecks Quietly Slowing Your Releases&rdquo;
                    </p>
                    <p className="text-xs text-muted-copy mt-0.5">
                      Arshdeep Kaur · Nov 30, 2026 · 05:20 PM IST
                    </p>
                  </div>
                </li>
                <li className="py-3 flex items-start gap-3">
                  <div className="mt-0.5 w-8 h-8 rounded-full bg-soft-green flex items-center justify-center text-forest shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-forest font-medium">
                      Saved Market Research Brief #301 with 3 verified external sources
                    </p>
                    <p className="text-xs text-muted-copy mt-0.5">
                      Haman Thapa · Dec 1, 2026 · 08:50 AM IST
                    </p>
                  </div>
                </li>
                <li className="py-3 flex items-start gap-3">
                  <div className="mt-0.5 w-8 h-8 rounded-full bg-soft-green flex items-center justify-center text-forest shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-forest font-medium">
                      Moved Sonia Patel (MetricPulse AI) to Proposal stage
                    </p>
                    <p className="text-xs text-muted-copy mt-0.5">
                      Arshdeep Kaur · Nov 30, 2026 · 02:10 PM IST
                    </p>
                  </div>
                </li>
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
