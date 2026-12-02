"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import {
  ActionCard,
  Button,
  KpiCard,
  SlideDrawer,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

const RANGE_MULT: Record<string, number> = { "7d": 0.3, "30d": 1, "90d": 2.7 };

export default function AnalyticsPage() {
  const { analyticsProviders, leads } = useWorkspace();
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d">("30d");
  const [drawer, setDrawer] = useState<
    null | "report" | "posts" | "funnel" | "actions"
  >(null);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const mult = RANGE_MULT[dateRange];
  const connected = analyticsProviders.filter((p) => p.connected);
  const socialProviders = analyticsProviders.filter(
    (p) => p.id === "prov-linkedin" || p.id === "prov-x"
  );
  const connectedSocial = socialProviders.filter((p) => p.connected);
  const totalImpressions = connected.reduce(
    (s, p) => s + Math.round((p.impressions ?? 0) * mult),
    0
  );
  const totalEnquiries = connected.reduce(
    (s, p) => s + Math.round((p.enquiries ?? 0) * mult),
    0
  );
  const hubspot = analyticsProviders.find((p) => p.id === "prov-hubspot");

  const handleExport = () => {
    if (isExporting) return;
    setIsExporting(true);
    window.setTimeout(() => {
      const rows = [
        ["Provider", "Status", "Impressions", "Enquiries", "Conversion"],
        ...analyticsProviders.map((p) => [
          p.provider,
          p.connected ? "Connected" : "Not connected",
          p.connected && p.impressions !== undefined
            ? String(Math.round(p.impressions * mult))
            : "Not available",
          p.connected && p.enquiries !== undefined
            ? String(Math.round(p.enquiries * mult))
            : "Not available",
          p.connected && p.conversionRate ? p.conversionRate : "Not available",
        ]),
      ];
      const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `growthos-analytics-${dateRange}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
      setDrawer(null);
      setToast(`Downloaded growthos-analytics-${dateRange}.csv.`);
    }, 400);
  };

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {/* Row 1: 3 Clean KPI Cards matching Screen 6 wireframe */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Content reach"
          value={
            connected.length > 0 ? totalImpressions.toLocaleString() : "—"
          }
          caption={
            connected.length > 0
              ? `Connected (${dateRange.toUpperCase()})`
              : "Not connected"
          }
          onClick={() => setDrawer("report")}
        />
        <KpiCard
          label="Website enquiries"
          value={connected.length > 0 ? String(totalEnquiries) : "—"}
          caption={
            connected.length > 0
              ? `Connected (${dateRange.toUpperCase()})`
              : "Not connected"
          }
          onClick={() => setDrawer("report")}
        />
        <KpiCard
          label="Lead conversion"
          value={hubspot?.connected ? hubspot.conversionRate ?? "4.6%" : "—"}
          caption={
            hubspot?.connected ? "HubSpot CRM synced" : "Not connected"
          }
          onClick={() => setDrawer("funnel")}
        />
      </section>

      {/* Row 2 & 3: Clean 2x2 Action Cards matching Screen 6 wireframe */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActionCard
          title="Brand performance"
          lines={[
            `Social channels connected: ${connectedSocial.length} of ${socialProviders.length}`,
            `Active range: Last ${dateRange.replace("d", "")} days`,
            "Missing data is never shown as zero",
          ]}
          actionLabel="Report"
          onAction={() => setDrawer("report")}
        />

        <ActionCard
          title="Content performance"
          lines={[
            "Top posts by reach and engagement",
            "Clicks and enquiries if measurable",
            "Identify topics worth repeating",
          ]}
          actionLabel="Posts"
          onAction={() => setDrawer("posts")}
        />

        <ActionCard
          title="Business funnel"
          lines={[
            "Visitors → enquiries → qualified leads",
            "Track source and conversion stage",
            "Export summary for review",
          ]}
          actionLabel="Funnel"
          onAction={() => setDrawer("funnel")}
        />

        <ActionCard
          title="Next recommendations"
          lines={[
            "Repeat useful high-performing topics",
            "Improve calls to action",
            "Prioritise qualified conversations",
          ]}
          actionLabel="Actions"
          onAction={() => setDrawer("actions")}
        />
      </section>

      {/* Brand Performance & Export Drawer */}
      <SlideDrawer
        open={drawer === "report"}
        title="Brand performance report"
        subtitle="Disconnected services are labelled Not connected / Not available."
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              aria-label="Date range"
              value={dateRange}
              onChange={(e) =>
                setDateRange(e.target.value as "7d" | "30d" | "90d")
              }
              className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>

            <Button
              size="sm"
              variant="secondary"
              loading={isExporting}
              loadingText="Exporting..."
              onClick={handleExport}
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
          </div>

          <div className="space-y-2.5">
            {analyticsProviders.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-[12px] border border-border-subtle space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-forest">
                    {p.provider}
                  </span>
                  <StatusBadge
                    label={p.connected ? "Connected" : "Not connected"}
                    tone={p.connected ? "success" : "neutral"}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                  <div>
                    <div className="text-muted-copy">Impressions</div>
                    <div className="font-semibold text-forest">
                      {p.connected && p.impressions !== undefined
                        ? Math.round(p.impressions * mult).toLocaleString()
                        : "Not available"}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-copy">Enquiries</div>
                    <div className="font-semibold text-forest">
                      {p.connected && p.enquiries !== undefined
                        ? Math.round(p.enquiries * mult)
                        : "Not available"}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-copy">Conversion</div>
                    <div className="font-semibold text-forest">
                      {p.connected ? p.conversionRate : "Not available"}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Link href="/settings" onClick={() => setDrawer(null)}>
            <Button variant="secondary" className="w-full">
              Manage integrations in Settings
            </Button>
          </Link>
        </div>
      </SlideDrawer>

      {/* Content Performance Drawer */}
      <SlideDrawer
        open={drawer === "posts"}
        title="Connected channel share"
        subtitle={`Range: ${dateRange.toUpperCase()}`}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-4">
          {connected.length === 0 ? (
            <p className="text-sm text-slate-copy">
              Not available — connect a channel in Settings first.
            </p>
          ) : (
            connected.map((prov) => {
              const count = Math.round((prov.impressions ?? 0) * mult);
              const pct =
                totalImpressions > 0
                  ? Math.round((count / totalImpressions) * 100)
                  : 0;
              return (
                <div key={prov.id} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-forest">
                      {prov.provider}
                    </span>
                    <span className="text-xs text-slate-copy">
                      {count.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-soft-green overflow-hidden">
                    <div
                      className="h-full bg-forest rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </SlideDrawer>

      {/* Funnel Drawer */}
      <SlideDrawer
        open={drawer === "funnel"}
        title="Business funnel"
        subtitle="Visitors → Enquiries → Qualified leads"
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-3 text-sm">
          <div className="p-4 rounded-[12px] bg-offwhite flex justify-between">
            <span className="text-slate-copy">Connected reach</span>
            <span className="font-semibold text-forest">
              {connected.length > 0 ? totalImpressions.toLocaleString() : "Not available"}
            </span>
          </div>
          <div className="p-4 rounded-[12px] bg-offwhite flex justify-between">
            <span className="text-slate-copy">Verified enquiries</span>
            <span className="font-semibold text-forest">
              {connected.length > 0 ? totalEnquiries : "Not available"}
            </span>
          </div>
          <div className="p-4 rounded-[12px] bg-soft-green flex justify-between">
            <span className="text-forest font-medium">Workspace leads</span>
            <span className="font-semibold text-forest">{leads.length}</span>
          </div>
        </div>
      </SlideDrawer>

      {/* Recommendations Drawer */}
      <SlideDrawer
        open={drawer === "actions"}
        title="Next recommendations"
        subtitle="Suggested actions based on connected metrics."
        onClose={() => setDrawer(null)}
      >
        <ul className="space-y-3 text-sm text-forest">
          <li className="p-4 rounded-[12px] border border-border-subtle">
            Repeat high-performing Conversational AI, EdTech AI, and AI-Powered Search case studies on LinkedIn.
          </li>
          <li className="p-4 rounded-[12px] border border-border-subtle">
            Connect HubSpot CRM in Settings to unlock pipeline attribution metrics.
          </li>
          <li className="p-4 rounded-[12px] border border-border-subtle">
            Follow up with overdue leads in Leads &amp; CRM before launching new outbound campaigns.
          </li>
        </ul>
      </SlideDrawer>
    </div>
  );
}
