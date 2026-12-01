"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download, Plug } from "lucide-react";
import {
  Button,
  Card,
  KpiCard,
  PageHeader,
  StatePanel,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { ScreenStateMode } from "@/lib/types";

const RANGE_MULTIPLIER: Record<string, number> = {
  "7d": 0.3,
  "30d": 1,
  "90d": 2.7,
};

export default function AnalyticsPage() {
  const { analyticsProviders } = useWorkspace();
  const [stateMode, setStateMode] = useState<ScreenStateMode>("ready");
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d">("30d");
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const mult = RANGE_MULTIPLIER[dateRange];

  const connectedProviders = analyticsProviders.filter((p) => p.connected);
  const hubspotProvider = analyticsProviders.find(
    (p) => p.id === "prov-hubspot"
  );
  const totalImpressions = connectedProviders.reduce(
    (sum, p) => sum + Math.round((p.impressions ?? 0) * mult),
    0
  );
  const totalEnquiries = connectedProviders.reduce(
    (sum, p) => sum + Math.round((p.enquiries ?? 0) * mult),
    0
  );
  const hubspotPipeline = hubspotProvider?.connected
    ? `$${Math.round(70500 * mult).toLocaleString()}`
    : "Not connected";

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
      const csv = rows.map((r) => r.join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `growthos-analytics-${dateRange}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
      setToast(
        `Downloaded growthos-analytics-${dateRange}.csv for connected providers.`
      );
    }, 450);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Measure reach, enquiries, and pipeline strictly from connected integrations. Disconnected services are labelled clearly rather than shown as zero."
        stateMode={stateMode}
        onStateModeChange={setStateMode}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 text-xs text-slate-copy bg-surface border border-border-subtle rounded-[10px] px-3 min-h-[42px]">
              <span className="font-medium">Range:</span>
              <select
                aria-label="Analytics date range"
                value={dateRange}
                onChange={(e) =>
                  setDateRange(e.target.value as "7d" | "30d" | "90d")
                }
                className="bg-transparent text-forest font-semibold focus:outline-none cursor-pointer"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </label>
            <Button
              variant="secondary"
              loading={isExporting}
              loadingText="Exporting CSV..."
              onClick={handleExport}
            >
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
          </div>
        }
      />

      <ToastBanner message={toast} onDismiss={() => setToast(null)} />

      {stateMode !== "ready" ? (
        <StatePanel
          mode={stateMode}
          title={
            stateMode === "empty"
              ? "No connected analytics providers"
              : undefined
          }
          message={
            stateMode === "empty"
              ? "Connect LinkedIn or Google Analytics 4 in Integrations & Settings to start measuring real reach and enquiries."
              : undefined
          }
          actionLabel="Return to Live Data"
          onAction={() => setStateMode("ready")}
        />
      ) : (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <KpiCard
              label="Connected Reach (Impressions)"
              value={
                connectedProviders.length > 0
                  ? totalImpressions.toLocaleString()
                  : "Not available"
              }
              caption={`From ${connectedProviders.length} connected services (${dateRange.toUpperCase()})`}
              tone={connectedProviders.length > 0 ? "success" : "neutral"}
            />
            <KpiCard
              label="Verified Enquiries"
              value={
                connectedProviders.length > 0
                  ? String(totalEnquiries)
                  : "Not available"
              }
              caption="Attributed strictly from connected channels"
              tone={connectedProviders.length > 0 ? "success" : "neutral"}
            />
            <KpiCard
              label="CRM Pipeline Sync"
              value={hubspotPipeline}
              caption={
                hubspotProvider?.connected
                  ? `Synced from HubSpot CRM (${dateRange.toUpperCase()})`
                  : "Connect HubSpot CRM in Settings to populate revenue attribution"
              }
              href="/settings"
              tone={hubspotProvider?.connected ? "success" : "neutral"}
            />
          </section>

          <Card className="overflow-hidden min-w-0 max-w-full">
            <div className="p-5 border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-forest">
                  Channel Performance &amp; Connection Status
                </h2>
                <p className="text-xs text-slate-copy mt-0.5">
                  Updates live when you connect or disconnect integrations in Settings.
                </p>
              </div>
              <Link href="/settings">
                <Button size="sm" variant="secondary">
                  <Plug className="w-4 h-4" />
                  Manage Connections
                </Button>
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-border-subtle bg-offwhite/70 text-xs font-semibold text-slate-copy">
                    <th className="py-3 px-5">Provider</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5">Impressions</th>
                    <th className="py-3 px-5">Enquiries</th>
                    <th className="py-3 px-5">Conversion</th>
                    <th className="py-3 px-5">Last Synced</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle text-sm">
                  {analyticsProviders.map((prov) => (
                    <tr key={prov.id} className="hover:bg-offwhite/40">
                      <td className="py-4 px-5 font-semibold text-forest">
                        {prov.provider}
                      </td>
                      <td className="py-4 px-5">
                        <StatusBadge
                          label={prov.connected ? "Connected" : "Not connected"}
                          tone={prov.connected ? "success" : "neutral"}
                        />
                      </td>
                      <td className="py-4 px-5 text-forest font-medium">
                        {prov.connected && prov.impressions !== undefined
                          ? Math.round(prov.impressions * mult).toLocaleString()
                          : "Not available"}
                      </td>
                      <td className="py-4 px-5 text-forest font-medium">
                        {prov.connected && prov.enquiries !== undefined
                          ? Math.round(prov.enquiries * mult)
                          : "Not available"}
                      </td>
                      <td className="py-4 px-5 text-slate-copy">
                        {prov.connected ? prov.conversionRate : "Not available"}
                      </td>
                      <td className="py-4 px-5 text-xs text-muted-copy">
                        {prov.connected ? prov.lastSynced : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-semibold text-forest">
              Connected Impressions Share ({dateRange.toUpperCase()})
            </h2>
            {connectedProviders.length === 0 ? (
              <p className="text-sm text-slate-copy">
                Not available — connect at least one channel in Settings to view share breakdown.
              </p>
            ) : (
              <div className="space-y-4">
                {connectedProviders.map((prov) => {
                  const count = Math.round((prov.impressions ?? 0) * mult);
                  const pct =
                    totalImpressions > 0
                      ? Math.round((count / totalImpressions) * 100)
                      : 0;
                  return (
                    <div key={prov.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-forest">
                          {prov.provider}
                        </span>
                        <span className="text-xs font-semibold text-slate-copy">
                          {count.toLocaleString()} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-soft-green overflow-hidden border border-border-subtle">
                        <div
                          className="h-full rounded-full bg-forest transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
