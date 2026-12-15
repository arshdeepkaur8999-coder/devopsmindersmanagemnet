"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  ExternalLink,
  FileText,
  Link2,
  Radar,
  RefreshCw,
  UserPlus,
  XCircle,
} from "lucide-react";
import {
  Button,
  Card,
  SlideDrawer,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { ApiClientError } from "@/lib/api-client";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { OpportunityRecord } from "@/lib/api-types";

export default function OpportunitiesPage() {
  const {
    opportunities,
    v2BackendReady,
    canEdit,
    discoverOpportunities,
    importOpportunity,
    updateOpportunityStatus,
    convertOpportunityToLead,
    draftProposalFromOpportunity,
  } = useWorkspace();

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "explicit_request" | "inferred_signal">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [importOpen, setImportOpen] = useState(false);
  const [importUrl, setImportUrl] = useState("");
  const [importText, setImportText] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<OpportunityRecord | null>(null);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const regionOptions = Array.from(
    new Set(opportunities.map((o) => o.region).filter(Boolean) as string[])
  );

  const filtered = opportunities.filter((o) => {
    const okType = typeFilter === "all" || o.type === typeFilter;
    const okStatus = statusFilter === "all" || o.status === statusFilter;
    const okRegion = regionFilter === "all" || o.region === regionFilter;
    const q = searchQuery.trim().toLowerCase();
    const okSearch =
      !q ||
      (o.title ?? "").toLowerCase().includes(q) ||
      (o.company ?? "").toLowerCase().includes(q) ||
      (o.fit_reasons ?? []).some((r) => r.toLowerCase().includes(q));
    return okType && okStatus && okRegion && okSearch;
  });

  const handleDiscover = async () => {
    if (isDiscovering || !canEdit) return;
    setErrorToast(null);
    setIsDiscovering(true);
    try {
      await discoverOpportunities();
      setToast("Opportunity Radar refreshed from permitted sources.");
    } catch (err) {
      setErrorToast(
        err instanceof ApiClientError && err.status === 404
          ? "GrowthOS 2.0 endpoint (/api/v1/opportunities/discover) is not deployed on the backend yet."
          : err instanceof Error
            ? err.message
            : "Opportunity discovery requires 2.0 backend endpoints."
      );
    } finally {
      setIsDiscovering(false);
    }
  };

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      <ToastBanner
        message={errorToast}
        tone="error"
        onDismiss={() => setErrorToast(null)}
      />

      {/* Header + Sub-nav (Radar | Research) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-[10px] border border-border-subtle bg-surface p-1">
          <span className="px-3 py-1.5 rounded-[8px] bg-soft-green text-forest text-xs font-semibold">
            Opportunity Radar ({filtered.length})
          </span>
          <Link
            href="/research"
            className="px-3 py-1.5 rounded-[8px] text-slate-copy hover:text-forest text-xs font-medium transition-colors"
          >
            Market Research
          </Link>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => setImportOpen(true)}>
              <Link2 className="w-4 h-4" />
              Import URL
            </Button>
            <Button
              loading={isDiscovering}
              loadingText="Discovering..."
              onClick={handleDiscover}
            >
              <RefreshCw className="w-4 h-4" />
              Refresh discovery
            </Button>
          </div>
        )}
      </div>

      {!v2BackendReady && (
        <Card className="p-4 border-[#F5D99B] bg-[#FEF6E6]/60">
          <p className="text-xs font-semibold text-[#8A5300]">
            Opportunity Radar Backend Endpoints Pending
          </p>
          <p className="text-xs text-[#8A5300]/90 mt-0.5">
            Once <code className="font-mono">/api/v1/opportunities/discover</code> and{" "}
            <code className="font-mono">/api/v1/opportunities</code> are deployed, evidence-backed B2B opportunities with fit scores will appear here.
          </p>
        </Card>
      )}

      {/* Filters */}
      <Card className="p-4 flex flex-wrap items-center gap-2.5">
        <input
          type="search"
          aria-label="Search opportunities"
          placeholder="Search by service, company, or reason..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest w-56 sm:w-64"
        />
        <select
          aria-label="Filter by signal type"
          value={typeFilter}
          onChange={(e) =>
            setTypeFilter(
              e.target.value as "all" | "explicit_request" | "inferred_signal"
            )
          }
          className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-xs font-medium text-forest"
        >
          <option value="all">All signal types</option>
          <option value="explicit_request">Explicit request</option>
          <option value="inferred_signal">Inferred signal</option>
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-xs font-medium text-forest"
        >
          <option value="all">All statuses</option>
          <option value="new">New</option>
          <option value="saved">Saved</option>
          <option value="reviewed">Reviewed</option>
          <option value="converted">Converted</option>
          <option value="dismissed">Dismissed</option>
        </select>
        <select
          aria-label="Filter by region"
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-xs font-medium text-forest"
        >
          <option value="all">All regions</option>
          {regionOptions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </Card>

      {/* Feed */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((opp) => (
            <Card key={opp.id} className="p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      label={
                        opp.type === "explicit_request"
                          ? "Explicit request"
                          : "Inferred signal"
                      }
                      tone={opp.type === "explicit_request" ? "success" : "warning"}
                    />
                    <span className="px-2.5 py-0.5 rounded-full bg-[#112A22] text-[#D4F358] text-[11px] font-bold">
                      Fit {opp.fit_score}/100
                    </span>
                    <StatusBadge label={opp.confidence} tone="neutral" />
                    <StatusBadge label={opp.status} tone="neutral" />
                  </div>
                  <h3 className="text-base font-bold text-forest">
                    {opp.title || opp.company || "Discovered opportunity"}
                  </h3>
                  <p className="text-xs text-slate-copy">
                    {(opp.fit_reasons ?? []).length > 0
                      ? `Match: ${(opp.fit_reasons ?? []).join(", ")}`
                      : "Profile match"}
                    {opp.region ? ` · ${opp.region}` : ""}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSelectedOpp(opp)}
                >
                  View evidence
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border-subtle">
                {canEdit && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busyId === opp.id}
                      onClick={async () => {
                        setBusyId(opp.id);
                        try {
                          await updateOpportunityStatus(opp.id, "saved");
                          setToast("Opportunity saved.");
                        } catch (err) {
                          setErrorToast(
                            err instanceof Error ? err.message : "Failed to save."
                          );
                        } finally {
                          setBusyId(null);
                        }
                      }}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      Save
                    </Button>
                    <Button
                      size="sm"
                      disabled={busyId === opp.id || opp.status === "converted"}
                      onClick={async () => {
                        setBusyId(opp.id);
                        try {
                          await convertOpportunityToLead(opp.id);
                          setToast("Converted to CRM Lead.");
                        } catch (err) {
                          setErrorToast(
                            err instanceof Error
                              ? err.message
                              : "Unable to create lead."
                          );
                        } finally {
                          setBusyId(null);
                        }
                      }}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Create lead
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busyId === opp.id}
                      onClick={async () => {
                        setBusyId(opp.id);
                        try {
                          await draftProposalFromOpportunity(opp.id);
                          setToast("Proposal draft created for review.");
                        } catch (err) {
                          setErrorToast(
                            err instanceof Error
                              ? err.message
                              : "Unable to draft proposal."
                          );
                        } finally {
                          setBusyId(null);
                        }
                      }}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Draft proposal
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busyId === opp.id}
                      onClick={async () => {
                        setBusyId(opp.id);
                        try {
                          await updateOpportunityStatus(opp.id, "dismissed");
                          setToast("Opportunity dismissed.");
                        } catch (err) {
                          setErrorToast(
                            err instanceof Error ? err.message : "Failed to dismiss."
                          );
                        } finally {
                          setBusyId(null);
                        }
                      }}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Dismiss
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-[12px] bg-soft-green text-forest flex items-center justify-center mx-auto">
            <Radar className="w-5 h-5" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-sm font-semibold text-forest">
              No opportunities discovered yet
            </h3>
            <p className="text-xs text-slate-copy leading-relaxed">
              Complete 2.0 Onboarding to set your services and target markets, then click Refresh discovery.
            </p>
          </div>
          <div className="flex justify-center gap-2 pt-1">
            <Link href="/onboarding">
              <Button size="sm" variant="secondary">
                Go to Onboarding
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Evidence Detail Drawer */}
      <SlideDrawer
        open={selectedOpp !== null}
        title={selectedOpp?.title || selectedOpp?.company || "Opportunity Evidence"}
        subtitle={
          selectedOpp
            ? `Fit ${selectedOpp.fit_score}/100 · ${selectedOpp.confidence} confidence`
            : ""
        }
        onClose={() => setSelectedOpp(null)}
      >
        {selectedOpp && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60 space-y-1">
              <p className="font-semibold text-forest">Source</p>
              <a
                href={selectedOpp.source_url}
                target="_blank"
                rel="noreferrer"
                className="text-forest underline inline-flex items-center gap-1 break-all"
              >
                <span>{selectedOpp.source_url}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
              <p className="text-muted-copy">
                Retrieved: {selectedOpp.retrieved_at}
              </p>
            </div>

            {selectedOpp.limitations && (
              <div className="p-3 rounded-[10px] bg-[#FEF6E6] border border-[#F5D99B] text-[#8A5300]">
                <strong>Limitations:</strong> {selectedOpp.limitations}
              </div>
            )}

            <div className="space-y-2">
              <p className="font-semibold text-forest">Verified Evidence</p>
              {(selectedOpp.evidence ?? []).map((ev, i) => (
                <div
                  key={i}
                  className="p-3 rounded-[10px] border border-border-subtle bg-surface space-y-1"
                >
                  <p className="text-forest leading-relaxed">{ev.excerpt}</p>
                  <a
                    href={ev.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-slate-copy underline break-all"
                  >
                    {ev.source_url}
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </SlideDrawer>

      {/* Import Permitted URL / Brief Drawer */}
      <SlideDrawer
        open={importOpen}
        title="Import Opportunity"
        subtitle="Import a permitted public URL or project brief for fit scoring"
        onClose={() => setImportOpen(false)}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if ((!importUrl.trim() && !importText.trim()) || isImporting) return;
            setErrorToast(null);
            setIsImporting(true);
            try {
              await importOpportunity({
                url: importUrl.trim() || undefined,
                description: importText.trim() || undefined,
              });
              setImportUrl("");
              setImportText("");
              setImportOpen(false);
              setToast("Opportunity imported and scored.");
            } catch (err) {
              setErrorToast(
                err instanceof ApiClientError && err.status === 404
                  ? "GrowthOS 2.0 endpoint (/api/v1/opportunities/import) is not deployed on the backend yet."
                  : err instanceof Error
                    ? err.message
                    : "Unable to import opportunity."
              );
            } finally {
              setIsImporting(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="imp-url" className="block text-xs font-medium text-forest mb-1">
              Public URL (optional)
            </label>
            <input
              id="imp-url"
              type="url"
              placeholder="https://example.com/rfp"
              value={importUrl}
              onChange={(e) => setImportUrl(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <div>
            <label htmlFor="imp-desc" className="block text-xs font-medium text-forest mb-1">
              Project brief / notes (optional)
            </label>
            <textarea
              id="imp-desc"
              rows={4}
              placeholder="Paste public RFP details or project requirements..."
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            loading={isImporting}
            loadingText="Importing..."
          >
            Import &amp; score opportunity
          </Button>
        </form>
      </SlideDrawer>
    </div>
  );
}
