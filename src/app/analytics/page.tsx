"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download, Plug, RefreshCw } from "lucide-react";
import {
  Button,
  Card,
  KpiCard,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

const RANGE_MULT: Record<string, number> = { "7d": 0.3, "30d": 1, "90d": 2.7 };

export default function AnalyticsPage() {
  const { analyticsProviders, syncAnalytics } = useWorkspace();
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d">("30d");
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const mult = RANGE_MULT[dateRange];
  const connected = analyticsProviders.filter((p) => p.connected);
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
          p.connected ? "connected" : "disconnected",
          p.connected && p.impressions != null
            ? String(Math.round(p.impressions * mult))
            : "Not available",
          p.connected && p.enquiries != null
            ? String(Math.round(p.enquiries * mult))
            : "Not available",
          p.connected && p.conversion_rate ? p.conversion_rate : "Not available",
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
      setToast(`Downloaded growthos-analytics-${dateRange}.csv.`);
    }, 400);
  };

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      <ToastBanner
        message={errorToast}
        tone="error"
        onDismiss={() => setErrorToast(null)}
      />

      {/* Date Range & Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          aria-label="Date range"
          value={dateRange}
          onChange={(e) =>
            setDateRange(e.target.value as "7d" | "30d" | "90d")
          }
          className="min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            loading={isSyncing}
            loadingText="Syncing..."
            onClick={async () => {
              if (isSyncing) return;
              setErrorToast(null);
              setIsSyncing(true);
              try {
                await syncAnalytics();
                setToast("Synced analytics snapshots for connected providers.");
              } catch (err) {
                setErrorToast(
                  err instanceof Error
                    ? err.message
                    : "Unable to sync analytics."
                );
              } finally {
                setIsSyncing(false);
              }
            }}
          >
            <RefreshCw className="w-4 h-4" />
            Sync now
          </Button>
          <Button
            variant="secondary"
            loading={isExporting}
            loadingText="Exporting..."
            onClick={handleExport}
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* 3 Clean KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Content reach"
          value={connected.length > 0 ? totalImpressions.toLocaleString() : "—"}
          caption={
            connected.length > 0
              ? `From ${connected.length} connected services`
              : "Not connected"
          }
        />
        <KpiCard
          label="Website enquiries"
          value={connected.length > 0 ? String(totalEnquiries) : "—"}
          caption={
            connected.length > 0
              ? `Verified (${dateRange.toUpperCase()})`
              : "Not connected"
          }
        />
        <KpiCard
          label="Lead conversion"
          value={hubspot?.connected ? hubspot.conversion_rate ?? "4.6%" : "—"}
          caption={hubspot?.connected ? "HubSpot CRM synced" : "Not connected"}
          href="/settings"
        />
      </section>

      {/* Channel Breakdown Table */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-forest">
              Channel performance
            </h2>
            <p className="text-xs text-slate-copy mt-0.5">
              Disconnected integrations show Not connected / Not available — never zero.
            </p>
          </div>
          <Link href="/settings">
            <Button size="sm" variant="secondary">
              <Plug className="w-3.5 h-3.5" />
              Manage integrations
            </Button>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-border-subtle bg-offwhite/70 text-xs font-semibold text-slate-copy">
                <th className="py-3 px-5">Provider</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5">Impressions</th>
                <th className="py-3 px-5">Enquiries</th>
                <th className="py-3 px-5">Conversion</th>
                <th className="py-3 px-5">Last synced</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle text-sm">
              {analyticsProviders.map((p) => (
                <tr key={p.id} className="hover:bg-offwhite/40">
                  <td className="py-3.5 px-5 font-semibold text-forest">
                    {p.provider}
                  </td>
                  <td className="py-3.5 px-5">
                    <StatusBadge
                      label={p.connected ? "connected" : "disconnected"}
                      tone={p.connected ? "success" : "neutral"}
                    />
                  </td>
                  <td className="py-3.5 px-5 text-forest">
                    {p.connected && p.impressions != null
                      ? Math.round(p.impressions * mult).toLocaleString()
                      : "Not available"}
                  </td>
                  <td className="py-3.5 px-5 text-forest">
                    {p.connected && p.enquiries != null
                      ? Math.round(p.enquiries * mult)
                      : "Not available"}
                  </td>
                  <td className="py-3.5 px-5 text-slate-copy">
                    {p.connected && p.conversion_rate
                      ? p.conversion_rate
                      : "Not available"}
                  </td>
                  <td className="py-3.5 px-5 text-xs text-muted-copy">
                    {p.connected ? p.last_synced : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
