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
  Settings,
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
import { useWorkspace } from "@/context/WorkspaceContext";
import type { ScreenStateMode } from "@/lib/types";

export default function DashboardPage() {
  const [stateMode, setStateMode] = useState<ScreenStateMode>("ready");
  const { drafts, calendarPosts, leads, activity } = useWorkspace();

  const draftsAwaitingApproval = drafts.filter(
    (d) => d.status === "In Review" || d.status === "Draft"
  );
  const overdueLeads = leads.filter((l) => l.overdue);
  const failedPosts = calendarPosts.filter((p) => p.status === "Failed");
  const scheduledPosts = calendarPosts.filter((p) => p.status === "Scheduled");

  const priorityCount =
    overdueLeads.length + failedPosts.length + draftsAwaitingApproval.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Daily priorities, items awaiting human approval, overdue follow-ups, and live workspace metrics."
        stateMode={stateMode}
        onStateModeChange={setStateMode}
        actions={
          <Link href="/content" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto">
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
          actionLabel={
            stateMode === "empty" ? "Open Content Studio" : "Return to Live Data"
          }
          onAction={() => setStateMode("ready")}
        />
      ) : (
        <>
          <section
            aria-label="Key performance indicators"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            <KpiCard
              label="Drafts Awaiting Approval"
              value={String(draftsAwaitingApproval.length)}
              caption="Click to review drafts in Content Studio"
              href="/content"
              tone={draftsAwaitingApproval.length > 0 ? "warning" : "success"}
            />
            <KpiCard
              label="Scheduled Posts"
              value={String(scheduledPosts.length)}
              caption={
                failedPosts.length > 0
                  ? `${failedPosts.length} failed post preserved for safe retry`
                  : "All scheduled posts healthy"
              }
              href="/calendar"
              tone={failedPosts.length > 0 ? "error" : "success"}
            />
            <KpiCard
              label="Active Qualified Leads"
              value={String(leads.length)}
              caption={
                overdueLeads.length > 0
                  ? `${overdueLeads.length} overdue follow-up needs attention`
                  : "All lead follow-ups on track"
              }
              href="/leads"
              tone={overdueLeads.length > 0 ? "warning" : "success"}
            />
          </section>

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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-4 sm:p-5 space-y-4 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-forest">
                  Needs Your Attention
                </h2>
                <StatusBadge
                  label={`${priorityCount} priority ${priorityCount === 1 ? "item" : "items"}`}
                  tone={priorityCount > 0 ? "warning" : "success"}
                />
              </div>

              <div className="space-y-3">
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

                {draftsAwaitingApproval.slice(0, 3).map((draft) => (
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

                {priorityCount === 0 && (
                  <div className="p-4 rounded-[12px] bg-soft-green border border-light-green text-sm text-forest flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    All overdue tasks, failed publishes, and draft reviews are cleared.
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-4 sm:p-5 space-y-4 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-forest">
                  Recent Activity
                </h2>
                <span className="text-xs text-muted-copy">Live log</span>
              </div>

              <ul className="divide-y divide-border-subtle">
                {activity.slice(0, 6).map((item) => (
                  <li key={item.id} className="py-3 flex items-start gap-3">
                    <div className="mt-0.5 w-8 h-8 rounded-full bg-soft-green flex items-center justify-center text-forest shrink-0">
                      {item.type === "lead" ? (
                        <Users className="w-4 h-4" />
                      ) : item.type === "research" ? (
                        <FileText className="w-4 h-4" />
                      ) : item.type === "settings" ? (
                        <Settings className="w-4 h-4" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-forest font-medium">
                        {item.text}
                      </p>
                      <p className="text-xs text-muted-copy mt-0.5">
                        {item.meta}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
