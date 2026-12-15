"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Bot,
  Briefcase,
  Compass,
  FileEdit,
  Globe,
  History,
  MessageSquareText,
  Play,
  Sparkles,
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
import type { AgentInfo, AgentRunRecord } from "@/lib/api-types";

const AGENT_ICONS: Record<AgentInfo["key"], React.ReactNode> = {
  growth_manager: <Compass className="w-4 h-4" />,
  business_hunter: <Briefcase className="w-4 h-4" />,
  market_analyst: <Globe className="w-4 h-4" />,
  content_creator: <FileEdit className="w-4 h-4" />,
  sales_assistant: <MessageSquareText className="w-4 h-4" />,
  performance_analyst: <BarChart3 className="w-4 h-4" />,
};

export default function AgentsPage() {
  const { agents, v2BackendReady, canEdit, runAgent, fetchAgentRuns } =
    useWorkspace();
  const [runningKey, setRunningKey] = useState<AgentInfo["key"] | null>(null);
  const [historyAgent, setHistoryAgent] = useState<{
    key: AgentInfo["key"];
    name: string;
  } | null>(null);
  const [runHistory, setRunHistory] = useState<AgentRunRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const openHistory = async (key: AgentInfo["key"], name: string) => {
    setHistoryAgent({ key, name });
    setRunHistory([]);
    setIsLoadingHistory(true);
    try {
      const runs = await fetchAgentRuns(key);
      setRunHistory(runs);
    } catch {
      setRunHistory([]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleRun = async (key: AgentInfo["key"], name: string) => {
    if (runningKey || !canEdit) return;
    setErrorToast(null);
    setRunningKey(key);
    try {
      const res = await runAgent(key);
      setToast(`${name} workflow ${res.status}.`);
    } catch (err) {
      setErrorToast(
        err instanceof ApiClientError && err.status === 404
          ? `${name} backend endpoint (/api/v1/agents/${key}/runs) is not deployed yet.`
          : err instanceof Error
            ? err.message
            : `${name} requires 2.0 backend /agents/{key}/runs endpoint.`
      );
    } finally {
      setRunningKey(null);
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

      <Card className="p-5 bg-[#EDE9FE]/55 border-[#DDD6FE] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-[10px] bg-white border border-[#DDD6FE] text-forest flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-forest">
              Your AI Growth Team
            </h2>
            <p className="text-xs text-slate-copy mt-0.5">
              Bounded backend workflows — every draft, lead, and proposal requires your review before external sending.
            </p>
          </div>
        </div>
        <StatusBadge
          label={v2BackendReady ? "Backend Connected" : "2.0 API Pending"}
          tone={v2BackendReady ? "success" : "warning"}
        />
      </Card>

      {agents.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-[12px] bg-[#EDE9FE] border border-[#DDD6FE] text-forest flex items-center justify-center mx-auto">
            <Bot className="w-5 h-5" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-sm font-semibold text-forest">
              No live AI workflows connected yet
            </h3>
            <p className="text-xs text-slate-copy leading-relaxed">
              This screen shows only live agents returned by{" "}
              <code className="font-mono">/api/v1/agents</code>. Once the 2.0 backend routes are deployed, your team workflows and run history will appear here automatically.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Link href="/content">
              <Button size="sm" variant="secondary">
                Open Content Studio
              </Button>
            </Link>
            <Link href="/research">
              <Button size="sm" variant="secondary">
                Open Market Research
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <Card key={agent.key} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-[10px] bg-[#EDE9FE] border border-[#DDD6FE] text-forest flex items-center justify-center shrink-0">
                      {AGENT_ICONS[agent.key] ?? <Bot className="w-4 h-4" />}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-forest">{agent.name}</h3>
                      <p className="text-[11px] font-medium text-muted-copy">
                        {agent.role}
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    label={agent.last_status ?? (agent.available ? "ready" : "unavailable")}
                    tone={
                      agent.last_status === "succeeded"
                        ? "success"
                        : agent.last_status === "failed"
                          ? "error"
                          : "neutral"
                    }
                  />
                </div>
                <p className="text-xs text-slate-copy leading-relaxed">
                  {agent.capability}
                </p>
              </div>

              <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-muted-copy">
                  {agent.last_run_at ? `Last: ${agent.last_run_at}` : "No runs yet"}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openHistory(agent.key, agent.name)}
                  >
                    <History className="w-3.5 h-3.5" />
                    History
                  </Button>
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={!agent.available}
                      loading={runningKey === agent.key}
                      loadingText="Running..."
                      onClick={() => handleRun(agent.key, agent.name)}
                    >
                      <Play className="w-3.5 h-3.5" />
                      Run
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SlideDrawer
        open={historyAgent !== null}
        title={historyAgent ? `${historyAgent.name} — Run History` : "Run History"}
        subtitle="Audit log of workflow runs, token usage, and outputs"
        onClose={() => setHistoryAgent(null)}
      >
        {isLoadingHistory ? (
          <p className="text-xs text-slate-copy">Loading run history...</p>
        ) : runHistory.length === 0 ? (
          <div className="p-4 rounded-[10px] border border-dashed border-border-subtle text-center text-xs text-muted-copy">
            No runs recorded yet for this workflow.
          </div>
        ) : (
          <div className="space-y-3">
            {runHistory.map((run) => (
              <div
                key={run.id}
                className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    label={run.status}
                    tone={
                      run.status === "succeeded"
                        ? "success"
                        : run.status === "failed"
                          ? "error"
                          : "neutral"
                    }
                  />
                  <span className="text-[11px] text-muted-copy">
                    {run.started_at ?? "—"}
                  </span>
                </div>
                {run.summary && <p className="text-forest">{run.summary}</p>}
                {(run.tokens != null || run.cost != null) && (
                  <p className="text-[11px] text-slate-copy">
                    {run.tokens != null ? `${run.tokens} tokens` : ""}
                    {run.tokens != null && run.cost != null ? " · " : ""}
                    {run.cost != null ? `$${run.cost}` : ""}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </SlideDrawer>
    </div>
  );
}
