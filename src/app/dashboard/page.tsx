"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import {
  ActionCard,
  Button,
  KpiCard,
  SlideDrawer,
  StatusBadge,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

const pad2 = (n: number) => String(n).padStart(2, "0");

export default function DashboardPage() {
  const {
    contentItems,
    leads,
    analyticsProviders,
    integrations,
    activity,
  } = useWorkspace();
  const [drawer, setDrawer] = useState<null | "tasks" | "activity" | "quick">(
    null
  );

  const scheduledOrPublished = contentItems.filter(
    (c) => c.status === "scheduled" || c.status === "published" || c.status === "approved" || c.status === "failed"
  );
  const draftsInReview = contentItems.filter(
    (c) => c.status === "draft" || c.status === "awaiting_approval"
  );
  const qualifiedLeads = leads.filter(
    (l) => l.status === "qualified" || l.status === "proposal" || l.status === "won"
  );
  const overdueLeads = leads.filter((l) => l.overdue);
  const failedPosts = contentItems.filter((c) => c.status === "failed");

  const connectedEnquiries = analyticsProviders
    .filter((p) => p.connected)
    .reduce((sum, p) => sum + (p.enquiries ?? 0), 0);
  const socialChannels = integrations.filter((i) => i.category === "Social");
  const connectedSocial = socialChannels.filter((i) => i.status === "connected");

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Posts this month"
          value={pad2(scheduledOrPublished.length)}
          href="/calendar"
        />
        <KpiCard
          label="Qualified leads"
          value={pad2(qualifiedLeads.length)}
          href="/leads"
        />
        <KpiCard
          label="Follow-ups due"
          value={pad2(overdueLeads.length)}
          href="/leads"
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="Today's priorities"
          lines={[
            `Review ${draftsInReview.length} content ${draftsInReview.length === 1 ? "draft" : "drafts"}`,
            `Follow up with ${overdueLeads.length} overdue ${overdueLeads.length === 1 ? "prospect" : "prospects"}`,
            failedPosts.length > 0
              ? `${failedPosts.length} failed post preserved for safe retry`
              : "Check social account status",
          ]}
          actionLabel="Open tasks"
          onAction={() => setDrawer("tasks")}
        />

        <ActionCard
          title="Recent activity"
          lines={activity.slice(0, 3).map((a) => a.text)}
          actionLabel="View activity"
          onAction={() => setDrawer("activity")}
        />

        <ActionCard
          title="Growth snapshot"
          lines={[
            `Verified enquiries: ${connectedEnquiries}`,
            connectedSocial.length > 0
              ? `Social channels connected: ${connectedSocial.length} of ${socialChannels.length} (${connectedSocial.map((s) => s.display_name).join(", ")})`
              : "Social channels connected: 0 — connect in Settings",
            "Use real metrics only",
          ]}
          actionLabel="Analytics"
          href="/analytics"
        />

        <ActionCard
          title="Quick actions"
          lines={[
            "Generate a social post",
            "Research a target industry",
            "Add a potential customer",
          ]}
          actionLabel="Create"
          onAction={() => setDrawer("quick")}
        />
      </section>

      <SlideDrawer
        open={drawer === "tasks"}
        title="Today's priorities"
        subtitle="Items needing human review or action across your workspace."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3">
          {overdueLeads.map((lead) => (
            <div
              key={lead.id}
              className="p-4 rounded-[12px] border border-[#F4C2C2] bg-[#FDECEC]/60 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-forest">
                  <AlertTriangle className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                  <span className="truncate">
                    Overdue: {lead.contact_name} ({lead.company})
                  </span>
                </div>
                <p className="text-xs text-slate-copy mt-0.5">
                  Due {lead.next_follow_up_at} · Owner: {lead.owner_name}
                </p>
              </div>
              <Link href="/leads" onClick={() => setDrawer(null)}>
                <Button size="sm" variant="secondary">
                  Review
                </Button>
              </Link>
            </div>
          ))}

          {failedPosts.map((post) => (
            <div
              key={post.id}
              className="p-4 rounded-[12px] border border-[#F5D99B] bg-[#FEF6E6]/70 flex items-center justify-between gap-3"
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
              <Link href="/calendar" onClick={() => setDrawer(null)}>
                <Button size="sm" variant="secondary">
                  Retry
                </Button>
              </Link>
            </div>
          ))}

          {draftsInReview.map((draft) => (
            <div
              key={draft.id}
              className="p-4 rounded-[12px] border border-border-subtle bg-offwhite/70 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={draft.status}
                    tone={draft.status === "awaiting_approval" ? "warning" : "neutral"}
                  />
                  <span className="text-sm font-semibold text-forest truncate">
                    {draft.title}
                  </span>
                </div>
                <p className="text-xs text-muted-copy mt-1">
                  {draft.platform} · {draft.updated_at}
                </p>
              </div>
              <Link href="/content" onClick={() => setDrawer(null)}>
                <Button size="sm" variant="secondary">
                  Open
                </Button>
              </Link>
            </div>
          ))}

          {overdueLeads.length === 0 &&
            failedPosts.length === 0 &&
            draftsInReview.length === 0 && (
              <div className="p-4 rounded-[12px] bg-soft-green text-sm text-forest flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                All priority items are cleared.
              </div>
            )}
        </div>
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "activity"}
        title="Recent activity"
        subtitle="GET /api/v1/dashboard/activity"
        onClose={() => setDrawer(null)}
      >
        <ul className="divide-y divide-border-subtle">
          {activity.map((item) => (
            <li key={item.id} className="py-3.5">
              <p className="text-sm font-medium text-forest">{item.text}</p>
              <p className="text-xs text-muted-copy mt-0.5">{item.meta}</p>
            </li>
          ))}
        </ul>
      </SlideDrawer>

      <SlideDrawer
        open={drawer === "quick"}
        title="Quick actions"
        subtitle="Choose a module to create new work."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3">
          <Link
            href="/content"
            onClick={() => setDrawer(null)}
            className="block p-4 rounded-[12px] border border-border-subtle hover:bg-soft-green transition-colors"
          >
            <div className="text-sm font-semibold text-forest">
              Generate a social post
            </div>
            <p className="text-xs text-slate-copy mt-1">
              Open Content Studio to create and review a new draft.
            </p>
          </Link>
          <Link
            href="/research"
            onClick={() => setDrawer(null)}
            className="block p-4 rounded-[12px] border border-border-subtle hover:bg-soft-green transition-colors"
          >
            <div className="text-sm font-semibold text-forest">
              Research a target industry
            </div>
            <p className="text-xs text-slate-copy mt-1">
              Open Market Research to gather sourced evidence and recommendations.
            </p>
          </Link>
          <Link
            href="/leads"
            onClick={() => setDrawer(null)}
            className="block p-4 rounded-[12px] border border-border-subtle hover:bg-soft-green transition-colors"
          >
            <div className="text-sm font-semibold text-forest">
              Add a potential customer
            </div>
            <p className="text-xs text-slate-copy mt-1">
              Open Leads &amp; CRM to manage prospects and follow-ups.
            </p>
          </Link>
        </div>
      </SlideDrawer>
    </div>
  );
}
