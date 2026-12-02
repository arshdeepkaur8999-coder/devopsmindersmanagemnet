"use client";

import React, { createContext, useContext, useRef, useState } from "react";
import {
  INITIAL_ANALYTICS_PROVIDERS,
  INITIAL_BRAND_PROFILE,
  INITIAL_CALENDAR_POSTS,
  INITIAL_DRAFTS,
  INITIAL_INTEGRATIONS,
  INITIAL_LEADS,
  INITIAL_RESEARCH_BRIEFS,
} from "@/lib/mock-data";
import type {
  AnalyticsProviderSummary,
  BrandProfile,
  CalendarPost,
  ContentDraft,
  IntegrationItem,
  LeadRecord,
  LeadStage,
  ResearchBrief,
} from "@/lib/types";

export interface ActivityItem {
  id: string;
  text: string;
  meta: string;
  type: "content" | "research" | "lead" | "calendar" | "settings";
}

const INITIAL_ACTIVITY: ActivityItem[] = [
  {
    id: "act-1",
    text: 'Approved LinkedIn post "Cutting Knowledge Lookup Time with AI-Powered Search"',
    meta: "Arshdeep Kaur · Dec 1, 2026 · 05:20 PM IST",
    type: "content",
  },
  {
    id: "act-2",
    text: "Saved Market Research Brief #301 on AI Automation & Agent Adoption",
    meta: "Haman Thapa · Dec 2, 2026 · 08:50 AM IST",
    type: "research",
  },
  {
    id: "act-3",
    text: "Moved Sonia Patel (DocuFlow Labs) to Proposal stage",
    meta: "Arshdeep Kaur · Nov 30, 2026 · 02:10 PM IST",
    type: "lead",
  },
];

interface WorkspaceContextValue {
  drafts: ContentDraft[];
  calendarPosts: CalendarPost[];
  researchBriefs: ResearchBrief[];
  leads: LeadRecord[];
  analyticsProviders: AnalyticsProviderSummary[];
  integrations: IntegrationItem[];
  brand: BrandProfile;
  activity: ActivityItem[];
  isRefreshingData: boolean;

  addDraft: (draft: ContentDraft) => void;
  updateDraft: (id: string, patch: Partial<ContentDraft>) => void;
  saveDraft: (id: string) => void;
  publishDraft: (id: string) => void;

  reschedulePost: (id: string, date: string, time: string) => void;
  retryFailedPost: (id: string) => void;

  addResearchBrief: (brief: ResearchBrief) => void;
  convertFindingToContent: (fact: string, sourceName: string) => string;
  convertFindingToLead: (fact: string, sourceName: string, market: string) => string;

  updateLeadStage: (id: string, stage: LeadStage) => void;
  completeLeadFollowUp: (id: string, note: string) => void;
  approveLeadOutreach: (id: string) => void;

  connectIntegration: (id: string) => void;
  disconnectIntegration: (id: string) => void;
  updateBrandProfile: (brand: BrandProfile) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [drafts, setDrafts] = useState<ContentDraft[]>(INITIAL_DRAFTS);
  const [calendarPosts, setCalendarPosts] = useState<CalendarPost[]>(
    INITIAL_CALENDAR_POSTS
  );
  const [researchBriefs, setResearchBriefs] = useState<ResearchBrief[]>(
    INITIAL_RESEARCH_BRIEFS
  );
  const [leads, setLeads] = useState<LeadRecord[]>(INITIAL_LEADS);
  const [integrations, setIntegrations] =
    useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [brand, setBrand] = useState<BrandProfile>(INITIAL_BRAND_PROFILE);
  const [activity, setActivity] = useState<ActivityItem[]>(INITIAL_ACTIVITY);
  const [isRefreshingData, setIsRefreshingData] = useState(false);
  const refreshTimerRef = useRef<number | null>(null);

  const triggerDataRefresh = () => {
    if (refreshTimerRef.current) {
      window.clearTimeout(refreshTimerRef.current);
    }
    setIsRefreshingData(true);
    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshingData(false);
      refreshTimerRef.current = null;
    }, 550);
  };

  const logActivity = (text: string, type: ActivityItem["type"]) => {
    triggerDataRefresh();
    setActivity((prev) => [
      {
        id: `act-${Date.now()}`,
        text,
        meta: `Workspace Admin · Just now (${brand.timezone})`,
        type,
      },
      ...prev.slice(0, 14),
    ]);
  };

  // Derive analytics provider connection state live from Integrations
  const analyticsProviders: AnalyticsProviderSummary[] =
    INITIAL_ANALYTICS_PROVIDERS.map((prov) => {
      if (prov.id === "prov-linkedin") {
        const linked = integrations.find((i) => i.id === "int-linkedin");
        const connected = linked?.status === "Connected";
        return connected
          ? {
              ...prov,
              connected: true,
              impressions: prov.impressions ?? 18420,
              enquiries: prov.enquiries ?? 14,
              conversionRate: prov.conversionRate ?? "3.4%",
              lastSynced: "Just now",
            }
          : { id: prov.id, provider: prov.provider, connected: false };
      }
      if (prov.id === "prov-x") {
        const xInt = integrations.find((i) => i.id === "int-x");
        const connected = xInt?.status === "Connected";
        return connected
          ? {
              id: prov.id,
              provider: prov.provider,
              connected: true,
              impressions: 6240,
              enquiries: 5,
              conversionRate: "2.1%",
              lastSynced: "Just now",
            }
          : { id: prov.id, provider: prov.provider, connected: false };
      }
      if (prov.id === "prov-ga4") {
        const ga4 = integrations.find((i) => i.id === "int-ga4");
        const connected = ga4?.status === "Connected";
        return connected
          ? {
              ...prov,
              connected: true,
              impressions: prov.impressions ?? 9640,
              enquiries: prov.enquiries ?? 9,
              conversionRate: prov.conversionRate ?? "2.8%",
              lastSynced: "Just now",
            }
          : { id: prov.id, provider: prov.provider, connected: false };
      }
      if (prov.id === "prov-hubspot") {
        const hub = integrations.find((i) => i.id === "int-hubspot");
        const connected = hub?.status === "Connected";
        return connected
          ? {
              id: prov.id,
              provider: prov.provider,
              connected: true,
              impressions: 4120,
              enquiries: 11,
              conversionRate: "4.6%",
              pipelineValue: "$70,500",
              lastSynced: "Just now",
            }
          : { id: prov.id, provider: prov.provider, connected: false };
      }
      return prov;
    });

  const addDraft = (draft: ContentDraft) => {
    setDrafts((prev) => [draft, ...prev]);
    logActivity(`Generated new draft "${draft.title}"`, "content");
  };

  const updateDraft = (id: string, patch: Partial<ContentDraft>) => {
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, ...patch, updatedAt: "Just now" } : d
      )
    );
    if (patch.status === "In Review") {
      const found = drafts.find((d) => d.id === id);
      if (found) logActivity(`Submitted "${found.title}" for approval`, "content");
    } else if (patch.status === "Approved") {
      const found = drafts.find((d) => d.id === id);
      if (found) logActivity(`Approved draft "${found.title}"`, "content");
    }
  };

  const saveDraft = (id: string) => {
    const found = drafts.find((d) => d.id === id);
    if (found) {
      logActivity(`Saved edits to "${found.title}"`, "content");
    }
  };

  const publishDraft = (id: string) => {
    const target = drafts.find((d) => d.id === id);
    if (!target || target.status !== "Approved") return;

    setDrafts((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: "Published", updatedAt: "Just now" } : d
      )
    );
    setCalendarPosts((prev) => [
      {
        id: `cal-${Date.now()}`,
        title: target.title,
        platform: target.platform,
        scheduledDate: "2026-12-01",
        scheduledTime: "12:30",
        status: "Published",
        owner: target.author,
        excerpt: target.body.slice(0, 140),
      },
      ...prev,
    ]);
    logActivity(`Published "${target.title}" to ${target.platform}`, "calendar");
  };

  const reschedulePost = (id: string, date: string, time: string) => {
    const target = calendarPosts.find((p) => p.id === id);
    setCalendarPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, scheduledDate: date, scheduledTime: time } : p
      )
    );
    if (target) {
      logActivity(
        `Rescheduled "${target.title}" to ${date} at ${time}`,
        "calendar"
      );
    }
  };

  const retryFailedPost = (id: string) => {
    const target = calendarPosts.find((p) => p.id === id);
    setCalendarPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: "Scheduled", failureReason: undefined }
          : p
      )
    );
    if (target) {
      logActivity(`Queued safe retry for "${target.title}"`, "calendar");
    }
  };

  const addResearchBrief = (brief: ResearchBrief) => {
    setResearchBriefs((prev) => [brief, ...prev]);
    logActivity(`Saved Market Research brief "${brief.title}"`, "research");
  };

  const convertFindingToContent = (fact: string, sourceName: string) => {
    const id = `cnt-${Date.now()}`;
    const newDraft: ContentDraft = {
      id,
      title: `Insight: ${sourceName}`,
      topic: fact.slice(0, 90),
      audience: brand.primaryAudience,
      platform: "LinkedIn",
      format: "Post",
      tone: "Educational",
      cta: brand.defaultCta,
      body: `Verified market finding (${sourceName}):\n"${fact}"\n\nWhat this means for growing businesses:\n- Focus on measurable operational outcomes from proof of concept to production.\n- Automate repetitive workflows with reliable, human-reviewed AI agents.\n\n${brand.defaultCta}`,
      status: "Draft",
      updatedAt: "Just now",
      author: "Workspace Admin",
    };
    setDrafts((prev) => [newDraft, ...prev]);
    logActivity(`Converted research finding into Content Draft`, "content");
    return id;
  };

  const convertFindingToLead = (
    fact: string,
    sourceName: string,
    market: string
  ) => {
    const id = `lead-${Date.now()}`;
    const newLead: LeadRecord = {
      id,
      name: "Target Account Prospect",
      company: `${market} Opportunity`,
      role: "VP Engineering",
      source: `Market Research (${sourceName})`,
      verifiedNeed: fact,
      fitRationale: `Matched from saved Market Research brief targeting ${market}.`,
      owner: "Haman Thapa",
      stage: "New",
      nextFollowUp: "2026-12-04",
      overdue: false,
      outreachDraft: `Hi — based on recent findings from ${sourceName}, businesses in ${market} are automating repetitive workflows with practical AI agents. Would you like to ${brand.defaultCta}?`,
      outreachApproved: false,
      notes: [
        {
          date: "Dec 1, 2026",
          text: `Created from Market Research finding (${sourceName}).`,
        },
      ],
    };
    setLeads((prev) => [newLead, ...prev]);
    logActivity(`Converted research finding into CRM Lead`, "lead");
    return id;
  };

  const updateLeadStage = (id: string, stage: LeadStage) => {
    const target = leads.find((l) => l.id === id);
    setLeads((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              stage,
              notes: [
                {
                  date: "Dec 1, 2026",
                  text: `Stage updated from ${l.stage} to ${stage}.`,
                },
                ...l.notes,
              ],
            }
          : l
      )
    );
    if (target) {
      logActivity(`Moved ${target.name} (${target.company}) to ${stage}`, "lead");
    }
  };

  const completeLeadFollowUp = (id: string, note: string) => {
    const target = leads.find((l) => l.id === id);
    setLeads((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              overdue: false,
              nextFollowUp: "2026-12-08",
              notes: [
                { date: "Dec 1, 2026", text: `Follow-up completed: ${note}` },
                ...l.notes,
              ],
            }
          : l
      )
    );
    if (target) {
      logActivity(`Completed follow-up for ${target.name}`, "lead");
    }
  };

  const approveLeadOutreach = (id: string) => {
    const target = leads.find((l) => l.id === id);
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, outreachApproved: true } : l))
    );
    if (target) {
      logActivity(`Approved outreach draft for ${target.name}`, "lead");
    }
  };

  const connectIntegration = (id: string) => {
    const target = integrations.find((i) => i.id === id);
    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              status: "Connected",
              accountLabel: i.accountLabel ?? "Connected via backend OAuth",
            }
          : i
      )
    );
    if (target) {
      logActivity(`Connected ${target.name} via backend OAuth`, "settings");
    }
  };

  const disconnectIntegration = (id: string) => {
    const target = integrations.find((i) => i.id === id);
    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, status: "Not Connected", accountLabel: undefined }
          : i
      )
    );
    if (target) {
      logActivity(`Disconnected ${target.name}`, "settings");
    }
  };

  const updateBrandProfile = (nextBrand: BrandProfile) => {
    setBrand(nextBrand);
    logActivity(`Updated Brand Profile (${nextBrand.companyName})`, "settings");
  };

  return (
    <WorkspaceContext.Provider
      value={{
        drafts,
        calendarPosts,
        researchBriefs,
        leads,
        analyticsProviders,
        integrations,
        brand,
        activity,
        isRefreshingData,
        addDraft,
        updateDraft,
        saveDraft,
        publishDraft,
        reschedulePost,
        retryFailedPost,
        addResearchBrief,
        convertFindingToContent,
        convertFindingToLead,
        updateLeadStage,
        completeLeadFollowUp,
        approveLeadOutreach,
        connectIntegration,
        disconnectIntegration,
        updateBrandProfile,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
