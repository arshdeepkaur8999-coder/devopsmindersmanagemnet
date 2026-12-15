"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  ApiClientError,
  apiRequest,
  clearStoredTokens,
  createIdempotencyKey,
  getStoredAccessToken,
  getStoredRefreshToken,
  getStoredWorkspaceId,
  isLiveBackendConfigured,
  setStoredTokens,
  setStoredWorkspaceId,
} from "@/lib/api-client";
import type {
  ActivityItem as BackendActivityItem,
  AgentInfo,
  AgentRunRecord,
  AnalyticsProviderSummary,
  AuthUser,
  BrandProfile,
  BusinessProfile,
  ContentItem,
  DashboardSummary,
  GoalRecord,
  GrowthActionRecord,
  GrowthPlanRecord,
  IntegrationList,
  IntegrationRecord,
  IntentSummaryItem,
  IntentSummaryResponse,
  LeadRecord,
  LeadStage,
  MemberUpdateRequest,
  MeResponse,
  OpportunityRecord,
  OutreachDraftOut,
  PageResponse,
  Platform,
  PriorityItem,
  PriorityList,
  ProductRecord,
  ProductSummary,
  ProposalRecord,
  RegisterResponse,
  ReportAccepted,
  ResearchReport,
  ResearchSource,
  TokenResponse,
  WorkspaceInfo,
  WorkspaceMember,
  WorkspaceOut,
  WorkspaceRole,
} from "@/lib/api-types";

export interface ActivityItem {
  id: string;
  text: string;
  meta: string;
  type: "content" | "research" | "lead" | "calendar" | "settings";
}

interface WorkspaceContextValue {
  // Multi-tenant auth & tenancy
  user: AuthUser | null;
  authReady: boolean;
  workspaces: WorkspaceInfo[];
  activeWorkspace: WorkspaceInfo;
  role: WorkspaceRole;
  members: WorkspaceMember[];
  backendMode: "live" | "demo";
  canEdit: boolean;
  canApproveOrPublish: boolean;
  canManageSettings: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, workspaceName: string) => Promise<void>;
  logout: () => Promise<void>;
  switchWorkspace: (workspaceId: string) => void;
  createWorkspace: (name: string, timezone: string) => Promise<void>;
  inviteMember: (email: string, role: WorkspaceRole) => Promise<void>;
  updateMember: (membershipId: string, patch: MemberUpdateRequest) => Promise<void>;

  // Domain data
  contentItems: ContentItem[];
  researchReports: ResearchReport[];
  leads: LeadRecord[];
  products: ProductRecord[];
  productSummary: ProductSummary | null;
  intentSummary: IntentSummaryItem[];
  productsBackendReady: boolean;
  businessProfile: BusinessProfile | null;
  goals: GoalRecord[];
  opportunities: OpportunityRecord[];
  agents: AgentInfo[];
  todayPlan: GrowthPlanRecord | null;
  v2BackendReady: boolean;
  analyticsProviders: AnalyticsProviderSummary[];
  integrations: IntegrationRecord[];
  brand: BrandProfile;
  activity: ActivityItem[];
  dashboardSummary: DashboardSummary | null;
  dashboardPriorities: PriorityItem[];
  isRefreshingData: boolean;

  // Content & Calendar actions (/api/v1/content & /api/v1/calendar)
  createManualDraft: (input: {
    title: string;
    platform: ContentItem["platform"];
    format: ContentItem["format"];
    body: string;
  }) => Promise<ContentItem>;
  generateContentDraft: (input: {
    topic: string;
    audience?: string;
    platform: ContentItem["platform"];
    format: ContentItem["format"];
    tone?: string;
    call_to_action?: string;
  }) => Promise<ContentItem>;
  updateContentItem: (id: string, patch: Partial<ContentItem>) => void;
  saveContentItem: (id: string) => Promise<void>;
  submitForApproval: (id: string) => Promise<void>;
  approveContent: (id: string) => Promise<void>;
  rejectContent: (id: string, comment: string) => Promise<void>;
  duplicateContent: (id: string) => Promise<ContentItem | null>;
  scheduleContent: (id: string, scheduledAt: string) => Promise<void>;
  cancelSchedule: (id: string) => Promise<void>;
  publishNow: (id: string) => Promise<void>;

  // Research actions (/api/v1/research)
  createResearchReport: (input: {
    topic: string;
    market: string;
    time_window_days?: number;
  }) => Promise<ResearchReport>;
  markReportReviewed: (reportId: string) => Promise<void>;
  loadReportSources: (reportId: string) => Promise<void>;
  convertFindingToContent: (
    reportId: string,
    publisher: string
  ) => Promise<string>;
  convertFindingToLead: (
    reportId: string,
    excerpt: string,
    publisher: string,
    market: string
  ) => Promise<string>;

  // Leads & CRM actions (/api/v1/leads)
  createLead: (input: {
    contact_name: string;
    company: string;
    email?: string;
    website?: string;
    role_title?: string;
    industry?: string;
    source?: string;
  }) => Promise<void>;
  updateLeadStage: (id: string, stage: LeadStage) => Promise<void>;
  completeLeadFollowUp: (id: string, notes: string) => Promise<void>;
  generateLeadOutreach: (id: string) => Promise<void>;
  approveLeadOutreach: (id: string) => Promise<void>;

  // Analytics & Integrations (/api/v1/analytics, /api/v1/integrations & /api/v1/brand-profile)
  syncAnalytics: () => Promise<void>;
  connectIntegration: (id: string) => Promise<void>;
  refreshIntegration: (id: string) => Promise<void>;
  disconnectIntegration: (id: string) => Promise<void>;
  updateBrandProfile: (brand: BrandProfile) => Promise<void>;

  // Products & Intent (/api/v1/products & /api/v1/events)
  fetchProducts: (params?: {
    q?: string;
    category?: string;
    in_stock?: boolean;
    min_price?: string;
    max_price?: string;
    sort?: string;
  }) => Promise<void>;
  createProduct: (input: {
    sku: string;
    title: string;
    category: string;
    price: string | number;
    currency: string;
    product_url: string;
    image_url?: string;
    description?: string;
    in_stock: boolean;
  }) => Promise<ProductRecord>;
  updateProduct: (id: string, patch: Partial<ProductRecord>) => Promise<ProductRecord>;
  deleteProduct: (id: string) => Promise<void>;
  generateCampaignFromProduct: (
    productId: string,
    platforms: Platform[]
  ) => Promise<ContentItem[]>;

  // GrowthOS AI 2.0 actions
  analyzeOnboardingWebsite: (website: string) => Promise<{ job_id?: string; status?: string }>;
  saveBusinessProfile: (profile: BusinessProfile) => Promise<BusinessProfile>;
  createGoal: (input: {
    type: string;
    title?: string;
    target_value?: number;
    currency?: string;
  }) => Promise<GoalRecord>;
  discoverOpportunities: (input?: {
    markets?: string[];
    services?: string[];
  }) => Promise<void>;
  updateOpportunityStatus: (
    id: string,
    status: OpportunityRecord["status"]
  ) => Promise<void>;
  convertOpportunityToLead: (id: string) => Promise<void>;
  draftProposalFromOpportunity: (id: string) => Promise<ProposalRecord>;
  importOpportunity: (input: { url?: string; description?: string }) => Promise<void>;
  generateGrowthPlan: () => Promise<GrowthPlanRecord>;
  updateGrowthAction: (
    planId: string,
    actionId: string,
    status: GrowthActionRecord["status"]
  ) => Promise<void>;
  runAgent: (agentKey: AgentInfo["key"]) => Promise<AgentRunRecord>;
  fetchAgentRuns: (agentKey: AgentInfo["key"]) => Promise<AgentRunRecord[]>;
}

const EMPTY_LIVE_WORKSPACE: WorkspaceInfo = {
  id: "",
  name: "Workspace",
  slug: "",
  timezone: "UTC",
  plan: "free",
  role: "viewer",
};

const EMPTY_LIVE_BRAND: BrandProfile = {
  website: "",
  services: [],
  audience: "",
  tone: "",
  default_cta: "",
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const backendMode: "live" | "demo" = "live";

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [workspaces, setWorkspaces] = useState<WorkspaceInfo[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>("");
  const [members, setMembers] = useState<WorkspaceMember[]>([]);

  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [researchReports, setResearchReports] = useState<ResearchReport[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [productSummary, setProductSummary] = useState<ProductSummary | null>(null);
  const [intentSummary, setIntentSummary] = useState<IntentSummaryItem[]>([]);
  const [productsBackendReady, setProductsBackendReady] = useState(false);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [goals, setGoals] = useState<GoalRecord[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunityRecord[]>([]);
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [todayPlan, setTodayPlan] = useState<GrowthPlanRecord | null>(null);
  const [v2BackendReady, setV2BackendReady] = useState(false);
  const [integrations, setIntegrations] = useState<IntegrationRecord[]>([]);
  const [brand, setBrand] = useState<BrandProfile>(EMPTY_LIVE_BRAND);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [dashboardSummary, setDashboardSummary] =
    useState<DashboardSummary | null>(null);
  const [dashboardPriorities, setDashboardPriorities] = useState<
    PriorityItem[]
  >([]);
  const [isRefreshingData, setIsRefreshingData] = useState(false);
  const refreshTimerRef = useRef<number | null>(null);

  const activeWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) ??
    workspaces[0] ??
    EMPTY_LIVE_WORKSPACE;
  const role: WorkspaceRole = activeWorkspace.role;

  // Role-based permission gates aligned with FastAPI spec Section 6
  const canEdit = role === "owner" || role === "admin" || role === "editor";
  const canApproveOrPublish = role === "owner" || role === "admin";
  const canManageSettings = role === "owner" || role === "admin";

  const triggerDataRefresh = () => {
    if (refreshTimerRef.current) {
      window.clearTimeout(refreshTimerRef.current);
    }
    setIsRefreshingData(true);
    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshingData(false);
      refreshTimerRef.current = null;
    }, 500);
  };

  const logActivity = (text: string, type: ActivityItem["type"]) => {
    triggerDataRefresh();
    setActivity((prev) => [
      {
        id: `act-${Date.now()}`,
        text,
        meta: `${user?.name ?? "Workspace User"} · Just now (${brand.timezone})`,
        type,
      },
      ...prev.slice(0, 14),
    ]);
  };

  const hydrateLiveWorkspaceData = async (workspaceId: string) => {
    if (!isLiveBackendConfigured()) return;
    setIsRefreshingData(true);
    try {
      const [
        membersRes,
        contentRes,
        researchRes,
        leadsRes,
        integrationsRes,
        brandRes,
        summaryRes,
        prioritiesRes,
        activityRes,
        productsRes,
        productSummaryRes,
        intentRes,
        bizProfileRes,
        goalsRes,
        oppsRes,
        agentsRes,
        planRes,
      ] = await Promise.allSettled([
        apiRequest<PageResponse<WorkspaceMember>>(
          `/workspaces/${workspaceId}/members?limit=50`
        ),
        apiRequest<PageResponse<ContentItem>>("/content?limit=50"),
        apiRequest<PageResponse<ResearchReport>>("/research?limit=50"),
        apiRequest<PageResponse<LeadRecord>>("/leads?limit=50"),
        apiRequest<IntegrationList>("/integrations"),
        apiRequest<BrandProfile>("/brand-profile"),
        apiRequest<DashboardSummary>("/dashboard/summary"),
        apiRequest<PriorityList>("/dashboard/priorities?limit=20"),
        apiRequest<PageResponse<BackendActivityItem>>("/dashboard/activity?limit=20"),
        apiRequest<PageResponse<ProductRecord>>("/products?limit=50"),
        apiRequest<ProductSummary>("/products/summary"),
        apiRequest<IntentSummaryResponse>("/events/summary?days=30&limit=10"),
        apiRequest<BusinessProfile>("/business-profile"),
        apiRequest<PageResponse<GoalRecord> | GoalRecord[]>("/goals"),
        apiRequest<PageResponse<OpportunityRecord>>("/opportunities?limit=30"),
        apiRequest<{ items?: AgentInfo[] } | AgentInfo[]>("/agents"),
        apiRequest<GrowthPlanRecord>("/growth-plans/today"),
      ]);

      if (membersRes.status === "fulfilled") setMembers(membersRes.value.items);
      if (contentRes.status === "fulfilled") setContentItems(contentRes.value.items);
      if (researchRes.status === "fulfilled") setResearchReports(researchRes.value.items);
      if (leadsRes.status === "fulfilled") setLeads(leadsRes.value.items);
      if (integrationsRes.status === "fulfilled") {
        const connectedItems = integrationsRes.value.items ?? [];
        const connectedProviders = new Set(connectedItems.map((i) => i.provider));
        const availableProviders: IntegrationRecord[] = (
          integrationsRes.value.providers ?? []
        )
          .filter((p) => !connectedProviders.has(p.provider))
          .map((p) => ({
            id: `provider-${p.provider}`,
            provider: p.provider,
            display_name: p.display_name,
            status: "disconnected",
            scopes: p.capabilities ?? [],
            capabilities: p.capabilities ?? [],
          }));
        setIntegrations([...connectedItems, ...availableProviders]);
      }
      if (brandRes.status === "fulfilled") setBrand(brandRes.value);
      if (summaryRes.status === "fulfilled") setDashboardSummary(summaryRes.value);
      if (prioritiesRes.status === "fulfilled") {
        setDashboardPriorities(prioritiesRes.value.items);
      }
      if (productsRes.status === "fulfilled") {
        setProducts(productsRes.value.items ?? []);
        setProductsBackendReady(true);
      } else {
        setProducts([]);
        setProductsBackendReady(false);
      }
      if (productSummaryRes.status === "fulfilled") {
        setProductSummary(productSummaryRes.value);
      } else {
        setProductSummary(null);
      }
      if (intentRes.status === "fulfilled") {
        setIntentSummary(
          intentRes.value.top_products ?? intentRes.value.items ?? []
        );
      } else {
        setIntentSummary([]);
      }
      const anyV2Ok =
        bizProfileRes.status === "fulfilled" ||
        goalsRes.status === "fulfilled" ||
        oppsRes.status === "fulfilled" ||
        agentsRes.status === "fulfilled" ||
        planRes.status === "fulfilled";
      setV2BackendReady(anyV2Ok);
      if (bizProfileRes.status === "fulfilled") {
        setBusinessProfile(bizProfileRes.value);
      } else {
        setBusinessProfile(null);
      }
      if (goalsRes.status === "fulfilled") {
        setGoals(Array.isArray(goalsRes.value) ? goalsRes.value : (goalsRes.value.items ?? []));
      } else {
        setGoals([]);
      }
      if (oppsRes.status === "fulfilled") {
        setOpportunities(oppsRes.value.items ?? []);
      } else {
        setOpportunities([]);
      }
      if (agentsRes.status === "fulfilled") {
        setAgents(Array.isArray(agentsRes.value) ? agentsRes.value : (agentsRes.value.items ?? []));
      } else {
        setAgents([]);
      }
      if (planRes.status === "fulfilled") {
        setTodayPlan(planRes.value);
      } else {
        setTodayPlan(null);
      }
      if (activityRes.status === "fulfilled") {
        const formatAction = (action: string) => {
          const map: Record<string, string> = {
            "user.registered": "Workspace account registered",
            "member.invited": "Invited a team member",
            "member.updated": "Updated member permissions",
            "content.created": "Created a content draft",
            "content.updated": "Updated a content draft",
            "content.submitted": "Submitted content for approval",
            "content.approved": "Approved content for publishing",
            "content.rejected": "Returned content to draft",
            "content.scheduled": "Scheduled a post on calendar",
            "content.schedule_cancelled": "Cancelled scheduled post",
            "product.created": "Added a product to catalog",
            "product.updated": "Updated product details",
            "product.deleted": "Removed a product from catalog",
            "brand_profile.updated": "Updated Brand Profile",
            "lead.created": "Added a new CRM lead",
            "lead.updated": "Updated lead stage",
            "research.created": "Started a market research report",
          };
          return (
            map[action] ??
            `${action.replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`
          );
        };
        const formatTimestamp = (iso: string) => {
          const d = new Date(iso);
          if (Number.isNaN(d.getTime())) return iso;
          return d.toLocaleString("en-IN", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          });
        };
        setActivity(
          activityRes.value.items.map((a) => ({
            id: a.id,
            text: a.summary || formatAction(a.action),
            meta: `${a.actor_name ?? "Member"} · ${formatTimestamp(a.created_at)}`,
            type:
              a.entity_type === "lead" ||
              a.entity_type === "research" ||
              a.entity_type === "content" ||
              a.entity_type === "calendar"
                ? a.entity_type
                : "settings",
          }))
        );
      }
    } finally {
      setIsRefreshingData(false);
    }
  };

  const syncFromMeAndWorkspaces = async () => {
    const storedWs = getStoredWorkspaceId();
    const [me, wsPage] = await Promise.all([
      apiRequest<MeResponse>("/auth/me"),
      apiRequest<PageResponse<WorkspaceOut>>("/workspaces?limit=50"),
    ]);
    setUser(me.user);

    const roleByWsId = new Map(
      me.memberships.map((m) => [m.workspace?.id ?? m.workspace_id ?? "", m.role])
    );
    const mappedWorkspaces: WorkspaceInfo[] = wsPage.items.map((ws) => ({
      ...ws,
      role: roleByWsId.get(ws.id) ?? me.active_membership?.role ?? "viewer",
    }));

    if (mappedWorkspaces.length > 0) {
      setWorkspaces(mappedWorkspaces);
      const activeMembershipWsId =
        me.active_membership?.workspace?.id ?? me.active_membership?.workspace_id;
      const nextWsId =
        (storedWs && mappedWorkspaces.some((w) => w.id === storedWs)
          ? storedWs
          : activeMembershipWsId) || mappedWorkspaces[0].id;
      setActiveWorkspaceId(nextWsId);
      setStoredWorkspaceId(nextWsId);
      void hydrateLiveWorkspaceData(nextWsId);
    }
  };

  // If NEXT_PUBLIC_API_BASE_URL is configured and token exists, hydrate from FastAPI
  useEffect(() => {
    if (!isLiveBackendConfigured()) return;
    const token = getStoredAccessToken();
    if (!token) {
      const timer = window.setTimeout(() => setAuthReady(true), 0);
      return () => window.clearTimeout(timer);
    }

    (async () => {
      try {
        await syncFromMeAndWorkspaces();
      } catch {
        clearStoredTokens();
        setUser(null);
      } finally {
        setAuthReady(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    if (isLiveBackendConfigured()) {
      const res = await apiRequest<TokenResponse>("/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email, password }),
      });
      setStoredTokens(res.access_token, res.refresh_token);
      await syncFromMeAndWorkspaces();
    } else {
      setUser({
        id: "usr-001",
        name: email.split("@")[0] || "Workspace User",
        email,
        is_active: true,
      });
    }
    triggerDataRefresh();
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    workspaceName: string
  ) => {
    if (isLiveBackendConfigured()) {
      await apiRequest<RegisterResponse>("/auth/register", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          name,
          email,
          password,
          workspace_name: workspaceName,
        }),
      });
      await login(email, password);
    } else {
      const newWs: WorkspaceInfo = {
        id: `ws-${Date.now()}`,
        name: workspaceName,
        slug: workspaceName.toLowerCase().replace(/\s+/g, "-"),
        timezone: "Asia/Kolkata",
        plan: "Starter",
        role: "owner",
      };
      setUser({ id: `usr-${Date.now()}`, name, email, is_active: true });
      setWorkspaces((prev) => [newWs, ...prev]);
      setActiveWorkspaceId(newWs.id);
    }
    triggerDataRefresh();
  };

  const logout = async () => {
    if (isLiveBackendConfigured()) {
      const refreshToken = getStoredRefreshToken();
      if (refreshToken) {
        try {
          await apiRequest("/auth/logout", {
            method: "POST",
            body: JSON.stringify({ refresh_token: refreshToken }),
          });
        } catch {
          // Ignore network errors on logout
        }
      }
      clearStoredTokens();
      setWorkspaces([]);
      setActiveWorkspaceId("");
      setMembers([]);
      setContentItems([]);
      setResearchReports([]);
      setLeads([]);
      setProducts([]);
      setProductSummary(null);
      setIntentSummary([]);
      setProductsBackendReady(false);
      setBusinessProfile(null);
      setGoals([]);
      setOpportunities([]);
      setAgents([]);
      setTodayPlan(null);
      setV2BackendReady(false);
      setIntegrations([]);
      setBrand(EMPTY_LIVE_BRAND);
      setActivity([]);
      setDashboardSummary(null);
      setDashboardPriorities([]);
    }
    setUser(null);
  };

  const switchWorkspace = (workspaceId: string) => {
    const target = workspaces.find((w) => w.id === workspaceId);
    if (!target) return;
    setActiveWorkspaceId(workspaceId);
    setStoredWorkspaceId(workspaceId);
    setBrand((prev) => ({
      ...prev,
      workspace_id: workspaceId,
      company_name: target.name,
      timezone: target.timezone,
    }));
    if (isLiveBackendConfigured()) {
      setMembers([]);
      setContentItems([]);
      setResearchReports([]);
      setLeads([]);
      setProducts([]);
      setProductSummary(null);
      setIntentSummary([]);
      setBusinessProfile(null);
      setGoals([]);
      setOpportunities([]);
      setAgents([]);
      setTodayPlan(null);
      setIntegrations([]);
      setActivity([]);
      setDashboardSummary(null);
      setDashboardPriorities([]);
      void hydrateLiveWorkspaceData(workspaceId);
    }
    logActivity(`Switched workspace to ${target.name} (${target.role})`, "settings");
  };

  const createWorkspace = async (name: string, timezone: string) => {
    const newWs: WorkspaceInfo = {
      id: `ws-${Date.now()}`,
      name,
      slug: name.toLowerCase().replace(/\s+/g, "-"),
      timezone,
      plan: "Starter",
      role: "owner",
    };
    setWorkspaces((prev) => [...prev, newWs]);
    setActiveWorkspaceId(newWs.id);
    setStoredWorkspaceId(newWs.id);
    setBrand((prev) => ({
      ...prev,
      workspace_id: newWs.id,
      company_name: name,
      timezone,
    }));
    logActivity(`Created new workspace "${name}"`, "settings");
  };

  const inviteMember = async (email: string, memberRole: WorkspaceRole) => {
    if (isLiveBackendConfigured()) {
      const created = await apiRequest<WorkspaceMember>(
        `/workspaces/${activeWorkspace.id}/members`,
        {
          method: "POST",
          body: JSON.stringify({ email, role: memberRole }),
        }
      );
      setMembers((prev) => [...prev, created]);
    } else {
      setMembers((prev) => [
        ...prev,
        {
          id: `mem-${Date.now()}`,
          user_id: `usr-${Date.now()}`,
          email,
          role: memberRole,
          status: "invited",
        },
      ]);
    }
    logActivity(`Invited ${email} as ${memberRole}`, "settings");
  };

  const updateMember = async (
    membershipId: string,
    patch: MemberUpdateRequest
  ) => {
    if (isLiveBackendConfigured()) {
      const updated = await apiRequest<WorkspaceMember>(
        `/workspaces/${activeWorkspace.id}/members/${membershipId}`,
        {
          method: "PATCH",
          body: JSON.stringify(patch),
        }
      );
      setMembers((prev) =>
        prev.map((m) => (m.id === membershipId ? updated : m))
      );
    } else {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === membershipId
            ? {
                ...m,
                role: patch.role ?? m.role,
                status: patch.status ?? m.status,
              }
            : m
        )
      );
    }
    logActivity(`Updated member ${membershipId}`, "settings");
  };

  // Analytics derived strictly from live Integrations returned by backend
  const analyticsProviders: AnalyticsProviderSummary[] = integrations.map(
    (integ) => ({
      id: integ.id,
      provider: integ.display_name || integ.provider,
      connected: integ.status === "connected",
      last_synced: integ.status === "connected" ? "Synced" : null,
      impressions: null,
      enquiries: null,
      conversion_rate: null,
    })
  );

  const createManualDraft = async (input: {
    title: string;
    platform: ContentItem["platform"];
    format: ContentItem["format"];
    body: string;
  }): Promise<ContentItem> => {
    const created = await apiRequest<ContentItem>("/content", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("man"),
      body: JSON.stringify(input),
    });
    setContentItems((prev) => [created, ...prev]);
    logActivity(`Created manual draft "${created.title}"`, "content");
    return created;
  };

  const generateContentDraft = async (input: {
    topic: string;
    audience?: string;
    platform: ContentItem["platform"];
    format: ContentItem["format"];
    tone?: string;
    call_to_action?: string;
  }): Promise<ContentItem> => {
    const payload = {
      topic: input.topic.trim(),
      platform: input.platform,
      format: input.format,
      ...(input.audience?.trim() ? { audience: input.audience.trim() } : {}),
      ...(input.tone?.trim() ? { tone: input.tone.trim() } : {}),
      ...(input.call_to_action?.trim()
        ? { call_to_action: input.call_to_action.trim() }
        : {}),
    };
    const created = await apiRequest<ContentItem>("/content/generate", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("gen"),
      body: JSON.stringify(payload),
    });
    setContentItems((prev) => [created, ...prev]);
    logActivity(`Generated AI draft "${created.title}"`, "content");
    return created;
  };

  const updateContentItem = (id: string, patch: Partial<ContentItem>) => {
    setContentItems((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, ...patch, updated_at: "Just now" } : c
      )
    );
  };

  const saveContentItem = async (id: string) => {
    const found = contentItems.find((c) => c.id === id);
    if (!found) return;
    if (isLiveBackendConfigured()) {
      const updated = await apiRequest<ContentItem>(`/content/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ title: found.title, body: found.body }),
      });
      if (updated && updated.id) {
        updateContentItem(id, updated);
      }
    }
    logActivity(`Saved edits to "${found.title}"`, "content");
  };

  const submitForApproval = async (id: string) => {
    const found = contentItems.find((c) => c.id === id);
    if (!found) return;
    if (isLiveBackendConfigured()) {
      const updated = await apiRequest<ContentItem>(
        `/content/${id}/submit-for-approval`,
        { method: "POST" }
      );
      if (updated && updated.id) {
        updateContentItem(id, updated);
      } else {
        updateContentItem(id, { status: "awaiting_approval" });
      }
    } else {
      updateContentItem(id, { status: "awaiting_approval" });
    }
    logActivity(`Submitted "${found.title}" for approval`, "content");
  };

  const approveContent = async (id: string) => {
    const found = contentItems.find((c) => c.id === id);
    if (!found) return;
    if (isLiveBackendConfigured()) {
      const updated = await apiRequest<ContentItem>(`/content/${id}/approve`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      if (updated && updated.id) {
        updateContentItem(id, updated);
      } else {
        updateContentItem(id, { status: "approved", reviewer_comment: null });
      }
    } else {
      updateContentItem(id, { status: "approved", reviewer_comment: null });
    }
    logActivity(`Approved "${found.title}"`, "content");
  };

  const rejectContent = async (id: string, comment: string) => {
    const found = contentItems.find((c) => c.id === id);
    if (!found) return;
    if (isLiveBackendConfigured()) {
      const updated = await apiRequest<ContentItem>(`/content/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ comment }),
      });
      if (updated && updated.id) {
        updateContentItem(id, updated);
      } else {
        updateContentItem(id, { status: "draft", reviewer_comment: comment });
      }
    } else {
      updateContentItem(id, { status: "draft", reviewer_comment: comment });
    }
    logActivity(`Returned "${found.title}" to draft with reviewer feedback`, "content");
  };

  const duplicateContent = async (id: string): Promise<ContentItem | null> => {
    const found = contentItems.find((c) => c.id === id);
    if (!found) return null;
    if (isLiveBackendConfigured()) {
      const dup = await apiRequest<ContentItem>(`/content/${id}/duplicate`, {
        method: "POST",
      });
      setContentItems((prev) => [dup, ...prev]);
      logActivity(`Duplicated "${found.title}" as new draft`, "content");
      return dup;
    }
    const dup: ContentItem = {
      ...found,
      id: `cnt-${Date.now()}`,
      title: `${found.title} (Copy)`,
      status: "draft",
      scheduled_at: null,
      published_at: null,
      updated_at: "Just now",
    };
    setContentItems((prev) => [dup, ...prev]);
    logActivity(`Duplicated "${found.title}" as new draft`, "content");
    return dup;
  };

  const scheduleContent = async (id: string, scheduledAt: string) => {
    const found = contentItems.find((c) => c.id === id);
    if (!found) return;
    const parsedDate = new Date(scheduledAt);
    const isoScheduledAt = Number.isNaN(parsedDate.getTime())
      ? scheduledAt
      : parsedDate.toISOString();
    if (isLiveBackendConfigured()) {
      if (found.status === "scheduled") {
        await apiRequest(`/calendar/items/${id}/schedule`, {
          method: "PATCH",
          body: JSON.stringify({ scheduled_at: isoScheduledAt }),
        });
      } else {
        await apiRequest("/calendar/schedule", {
          method: "POST",
          idempotencyKey: createIdempotencyKey("sched"),
          body: JSON.stringify({ content_id: id, scheduled_at: isoScheduledAt }),
        });
      }
    }
    updateContentItem(id, {
      status: "scheduled",
      scheduled_at: isoScheduledAt,
      failure_reason: null,
    });
    logActivity(`Scheduled "${found.title}" for ${isoScheduledAt}`, "calendar");
  };

  const cancelSchedule = async (id: string) => {
    const found = contentItems.find((c) => c.id === id);
    if (!found) return;
    if (isLiveBackendConfigured()) {
      await apiRequest(`/calendar/items/${id}/schedule`, { method: "DELETE" });
    }
    updateContentItem(id, {
      status: "approved",
      scheduled_at: null,
      failure_reason: null,
    });
    logActivity(`Cancelled schedule for "${found.title}" (draft preserved)`, "calendar");
  };

  const publishNow = async (id: string) => {
    const found = contentItems.find((c) => c.id === id);
    if (!found || found.status !== "approved") return;
    if (isLiveBackendConfigured()) {
      const updated = await apiRequest<ContentItem>(
        `/calendar/items/${id}/publish-now`,
        {
          method: "POST",
          idempotencyKey: createIdempotencyKey("pub"),
        }
      );
      updateContentItem(id, updated);
      logActivity(`Queued publish for "${found.title}" on ${found.platform}`, "calendar");
      return;
    }
    updateContentItem(id, {
      status: "published",
      published_at: new Date().toISOString(),
    });
    logActivity(`Published "${found.title}" to ${found.platform}`, "calendar");
  };

  const createResearchReport = async (input: {
    topic: string;
    market: string;
    time_window_days?: number;
  }): Promise<ResearchReport> => {
    const accepted = await apiRequest<ReportAccepted>("/research", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("res"),
      body: JSON.stringify({
        topic: input.topic,
        market: input.market,
        time_window_days: input.time_window_days ?? 90,
      }),
    });
    const fetched = await apiRequest<ResearchReport>(
      `/research/${accepted.id}`
    );
    setResearchReports((prev) => [fetched, ...prev]);
    logActivity(`Created research report "${fetched.topic}"`, "research");
    return fetched;
  };

  const markReportReviewed = async (reportId: string) => {
    await apiRequest(`/research/${reportId}/mark-reviewed`, {
      method: "POST",
    });
    setResearchReports((prev) =>
      prev.map((r) =>
        r.id === reportId ? { ...r, reviewed_at: new Date().toISOString() } : r
      )
    );
    logActivity(`Marked research report ${reportId} reviewed`, "research");
  };

  const loadReportSources = async (reportId: string) => {
    if (!isLiveBackendConfigured()) return;
    const res = await apiRequest<PageResponse<ResearchSource>>(
      `/research/${reportId}/sources?limit=50`
    );
    setResearchReports((prev) =>
      prev.map((r) =>
        r.id === reportId ? { ...r, sources: res.items } : r
      )
    );
  };

  const convertFindingToContent = async (
    reportId: string,
    publisher: string
  ): Promise<string> => {
    const created = await apiRequest<ContentItem>(
      `/research/${reportId}/create-content-brief`,
      {
        method: "POST",
        body: JSON.stringify({
          platform: "linkedin",
          format: "text_post",
          title: `Insight: ${publisher}`,
        }),
      }
    );
    setContentItems((prev) => [created, ...prev]);
    logActivity(`Created Content Brief from research (${publisher})`, "content");
    return created.id;
  };

  const convertFindingToLead = async (
    reportId: string,
    excerpt: string,
    publisher: string,
    market: string
  ): Promise<string> => {
    const created = await apiRequest<LeadRecord>(
      `/research/${reportId}/create-lead`,
      {
        method: "POST",
        body: JSON.stringify({
          company: `${market} Opportunity`,
          contact_name: "Target Account Prospect",
          verified_need: excerpt || undefined,
          source: `Market Research (${publisher})`,
        }),
      }
    );
    setLeads((prev) => [created, ...prev]);
    logActivity(`Created CRM Lead from research (${publisher})`, "lead");
    return created.id;
  };

  const createLead = async (input: {
    contact_name: string;
    company: string;
    email?: string;
    website?: string;
    role_title?: string;
    industry?: string;
    source?: string;
  }) => {
    const created = await apiRequest<LeadRecord>("/leads", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("lead"),
      body: JSON.stringify({
        company: input.company,
        contact_name: input.contact_name,
        email: input.email || undefined,
        website: input.website || undefined,
        industry: input.industry || undefined,
        source: input.source ?? "manual",
      }),
    });
    setLeads((prev) => [created, ...prev]);
    logActivity(`Added lead ${created.contact_name} (${created.company})`, "lead");
  };

  const updateLeadStage = async (id: string, stage: LeadStage) => {
    const target = leads.find((l) => l.id === id);
    if (!target) return;
    await apiRequest(`/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: stage }),
    });
    const nowIso = new Date().toISOString();
    setLeads((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              status: stage,
              activities: [
                {
                  id: `la-${Date.now()}`,
                  activity_type: "stage_change",
                  notes: `Stage updated from ${l.status} to ${stage}.`,
                  occurred_at: nowIso,
                },
                ...(l.activities ?? []),
              ],
            }
          : l
      )
    );
    logActivity(`Moved ${target.contact_name} (${target.company}) to ${stage}`, "lead");
  };

  const completeLeadFollowUp = async (id: string, notes: string) => {
    const target = leads.find((l) => l.id === id);
    if (!target) return;
    await apiRequest(`/leads/${id}/mark-follow-up-complete`, {
      method: "POST",
      body: JSON.stringify({ notes }),
    });
    const nowIso = new Date().toISOString();
    setLeads((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              overdue: false,
              next_follow_up_at: null,
              activities: [
                {
                  id: `la-${Date.now()}`,
                  activity_type: "note",
                  notes: `Follow-up completed: ${notes}`,
                  occurred_at: nowIso,
                },
                ...(l.activities ?? []),
              ],
            }
          : l
      )
    );
    logActivity(`Completed follow-up for ${target.contact_name}`, "lead");
  };

  const generateLeadOutreach = async (id: string) => {
    const target = leads.find((l) => l.id === id);
    if (!target) return;
    if (isLiveBackendConfigured()) {
      const res = await apiRequest<OutreachDraftOut>(
        `/leads/${id}/draft-outreach`,
        {
          method: "POST",
          body: JSON.stringify({}),
        }
      );
      const formattedDraft = res.subject
        ? `Subject: ${res.subject}\n\n${res.body ?? ""}`
        : res.body ?? "";
      setLeads((prev) =>
        prev.map((l) =>
          l.id === id
            ? {
                ...l,
                ...(res.lead ?? {}),
                outreach_draft: formattedDraft,
                outreach_approved: false,
                activities: res.activity
                  ? [res.activity, ...(l.activities ?? [])]
                  : l.activities,
              }
            : l
        )
      );
      logActivity(`Generated outreach draft for ${target.contact_name}`, "lead");
    }
  };

  const approveLeadOutreach = async (id: string) => {
    const target = leads.find((l) => l.id === id);
    if (!target) return;
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, outreach_approved: true } : l))
    );
    logActivity(`Approved outreach draft for ${target.contact_name}`, "lead");
  };

  const syncAnalytics = async () => {
    if (isLiveBackendConfigured()) {
      await hydrateLiveWorkspaceData(activeWorkspace.id);
    }
    logActivity("Synced analytics snapshots for connected providers", "settings");
  };

  const connectIntegration = async (id: string) => {
    const target = integrations.find((i) => i.id === id);
    if (!target) return;
    if (isLiveBackendConfigured()) {
      const res = await apiRequest<{ redirect_url?: string }>(
        `/integrations/${target.provider}/connect`,
        { method: "POST" }
      );
      if (res.redirect_url) {
        window.location.href = res.redirect_url;
        return;
      }
    }
    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              status: "connected",
              account_label: i.account_label ?? "Connected via backend OAuth",
            }
          : i
      )
    );
    logActivity(`Connected ${target.display_name} via backend OAuth`, "settings");
  };

  const refreshIntegration = async (id: string) => {
    const target = integrations.find((i) => i.id === id);
    if (!target) return;
    if (isLiveBackendConfigured()) {
      const updated = await apiRequest<IntegrationRecord>(
        `/integrations/${id}/refresh`,
        { method: "POST" }
      );
      setIntegrations((prev) =>
        prev.map((i) => (i.id === id ? updated : i))
      );
    }
    logActivity(`Refreshed ${target.display_name} connection`, "settings");
  };

  const disconnectIntegration = async (id: string) => {
    const target = integrations.find((i) => i.id === id);
    if (!target) return;
    if (isLiveBackendConfigured()) {
      await apiRequest(`/integrations/${id}`, { method: "DELETE" });
    }
    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, status: "disconnected", account_label: null }
          : i
      )
    );
    logActivity(`Disconnected ${target.display_name}`, "settings");
  };

  const updateBrandProfile = async (nextBrand: BrandProfile) => {
    if (isLiveBackendConfigured()) {
      const saved = await apiRequest<BrandProfile>("/brand-profile", {
        method: "PUT",
        body: JSON.stringify({
          logo_asset_id: nextBrand.logo_asset_id ?? null,
          website: nextBrand.website || null,
          services: nextBrand.services ?? [],
          audience: nextBrand.audience || null,
          tone: nextBrand.tone || null,
          default_cta: nextBrand.default_cta || null,
          brand_guidelines: nextBrand.brand_guidelines || null,
        }),
      });
      setBrand({ ...nextBrand, ...saved });
    } else {
      setBrand(nextBrand);
    }
    setWorkspaces((prev) =>
      prev.map((w) =>
        w.id === activeWorkspace.id
          ? {
              ...w,
              name: nextBrand.company_name || w.name,
              timezone: nextBrand.timezone || w.timezone,
            }
          : w
      )
    );
    logActivity(
      `Updated Brand Profile (${nextBrand.company_name || activeWorkspace.name})`,
      "settings"
    );
  };

  const refreshProductSummary = () => {
    void apiRequest<ProductSummary>("/products/summary")
      .then(setProductSummary)
      .catch(() => {});
  };

  const fetchProducts = async (params?: {
    q?: string;
    category?: string;
    in_stock?: boolean;
    min_price?: string;
    max_price?: string;
    sort?: string;
  }) => {
    const buildQuery = (includeSort: boolean) => {
      const qs = new URLSearchParams({ limit: "50" });
      if (params?.q?.trim()) qs.set("q", params.q.trim());
      if (params?.category && params.category !== "all") {
        qs.set("category", params.category);
      }
      if (typeof params?.in_stock === "boolean") {
        qs.set("in_stock", String(params.in_stock));
      }
      if (params?.min_price?.trim()) qs.set("min_price", params.min_price.trim());
      if (params?.max_price?.trim()) qs.set("max_price", params.max_price.trim());
      if (includeSort && params?.sort && params.sort !== "discount_desc") {
        qs.set("sort", params.sort);
      }
      return qs.toString();
    };

    try {
      const res = await apiRequest<PageResponse<ProductRecord>>(
        `/products?${buildQuery(true)}`
      );
      setProducts(res.items ?? []);
      setProductsBackendReady(true);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 422 && params?.sort) {
        const res = await apiRequest<PageResponse<ProductRecord>>(
          `/products?${buildQuery(false)}`
        );
        setProducts(res.items ?? []);
        setProductsBackendReady(true);
        return;
      }
      throw err;
    }
  };

  const createProduct = async (input: {
    sku: string;
    title: string;
    category: string;
    price: string | number;
    currency: string;
    product_url: string;
    image_url?: string;
    description?: string;
    in_stock: boolean;
  }): Promise<ProductRecord> => {
    const created = await apiRequest<ProductRecord>("/products", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("prod"),
      body: JSON.stringify(input),
    });
    setProducts((prev) => [created, ...prev]);
    setProductsBackendReady(true);
    refreshProductSummary();
    logActivity(`Added product "${created.title}" (${created.sku})`, "settings");
    return created;
  };

  const updateProduct = async (
    id: string,
    patch: Partial<ProductRecord>
  ): Promise<ProductRecord> => {
    const updated = await apiRequest<ProductRecord>(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    refreshProductSummary();
    logActivity(`Updated product "${updated.title}"`, "settings");
    return updated;
  };

  const deleteProduct = async (id: string) => {
    await apiRequest(`/products/${id}`, { method: "DELETE" });
    setProducts((prev) => prev.filter((p) => p.id !== id));
    refreshProductSummary();
    logActivity("Removed product from catalog", "settings");
  };

  const generateCampaignFromProduct = async (
    productId: string,
    platforms: Platform[]
  ): Promise<ContentItem[]> => {
    const res = await apiRequest<
      | { items?: ContentItem[]; drafts?: ContentItem[]; content_items?: ContentItem[] }
      | ContentItem[]
    >(`/products/${productId}/generate-campaign`, {
      method: "POST",
      idempotencyKey: createIdempotencyKey("camp"),
      body: JSON.stringify({ platforms }),
    });
    const createdItems = Array.isArray(res)
      ? res
      : (res.items ?? res.drafts ?? res.content_items ?? []);
    if (createdItems.length > 0) {
      setContentItems((prev) => [...createdItems, ...prev]);
    } else {
      void apiRequest<PageResponse<ContentItem>>("/content?limit=50")
        .then((page) => setContentItems(page.items ?? []))
        .catch(() => {});
    }
    logActivity(
      `Generated ${createdItems.length} product campaign draft(s)`,
      "content"
    );
    return createdItems;
  };

  // GrowthOS AI 2.0 Actions
  const analyzeOnboardingWebsite = async (website: string) => {
    return apiRequest<{ job_id?: string; status?: string }>("/onboarding/analyze", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("onb"),
      body: JSON.stringify({ website }),
    });
  };

  const saveBusinessProfile = async (profile: BusinessProfile) => {
    const saved = await apiRequest<BusinessProfile>("/business-profile", {
      method: "PUT",
      body: JSON.stringify(profile),
    });
    setBusinessProfile(saved);
    setV2BackendReady(true);
    logActivity("Confirmed 2.0 business profile", "settings");
    return saved;
  };

  const createGoal = async (input: {
    type: string;
    title?: string;
    target_value?: number;
    currency?: string;
  }) => {
    const created = await apiRequest<GoalRecord>("/goals", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("goal"),
      body: JSON.stringify(input),
    });
    setGoals((prev) => [created, ...prev]);
    setV2BackendReady(true);
    logActivity(`Set growth goal: ${created.title || created.type}`, "settings");
    return created;
  };

  const discoverOpportunities = async (input?: {
    markets?: string[];
    services?: string[];
  }) => {
    await apiRequest("/opportunities/discover", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("disc"),
      body: JSON.stringify(input ?? {}),
    });
    const refreshed = await apiRequest<PageResponse<OpportunityRecord>>(
      "/opportunities?limit=30"
    );
    setOpportunities(refreshed.items ?? []);
    logActivity("Refreshed Opportunity Radar", "research");
  };

  const updateOpportunityStatus = async (
    id: string,
    status: OpportunityRecord["status"]
  ) => {
    const updated = await apiRequest<OpportunityRecord>(`/opportunities/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setOpportunities((prev) => prev.map((o) => (o.id === id ? updated : o)));
  };

  const convertOpportunityToLead = async (id: string) => {
    const lead = await apiRequest<LeadRecord>(`/opportunities/${id}/create-lead`, {
      method: "POST",
      idempotencyKey: createIdempotencyKey("opplead"),
      body: JSON.stringify({}),
    });
    setLeads((prev) => [lead, ...prev]);
    setOpportunities((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: "converted" } : o))
    );
    logActivity(`Converted opportunity to lead: ${lead.company}`, "lead");
  };

  const draftProposalFromOpportunity = async (id: string) => {
    const proposal = await apiRequest<ProposalRecord>(
      `/opportunities/${id}/draft-proposal`,
      {
        method: "POST",
        idempotencyKey: createIdempotencyKey("prop"),
        body: JSON.stringify({}),
      }
    );
    logActivity("Drafted evidence-based proposal", "lead");
    return proposal;
  };

  const generateGrowthPlan = async () => {
    const plan = await apiRequest<GrowthPlanRecord>("/growth-plans/generate", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("plan"),
      body: JSON.stringify({}),
    });
    setTodayPlan(plan);
    logActivity("Generated daily growth plan", "settings");
    return plan;
  };

  const updateGrowthAction = async (
    planId: string,
    actionId: string,
    status: GrowthActionRecord["status"]
  ) => {
    await apiRequest(`/growth-plans/${planId}/actions/${actionId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setTodayPlan((prev) =>
      prev && prev.id === planId
        ? {
            ...prev,
            actions: prev.actions.map((a) =>
              a.id === actionId ? { ...a, status } : a
            ),
          }
        : prev
    );
  };

  const runAgent = async (agentKey: AgentInfo["key"]) => {
    const run = await apiRequest<AgentRunRecord>(`/agents/${agentKey}/runs`, {
      method: "POST",
      idempotencyKey: createIdempotencyKey(`agent-${agentKey}`),
      body: JSON.stringify({}),
    });
    logActivity(`Triggered ${agentKey.replace(/_/g, " ")} agent`, "research");
    return run;
  };

  const fetchAgentRuns = async (agentKey: AgentInfo["key"]) => {
    const res = await apiRequest<
      PageResponse<AgentRunRecord> | AgentRunRecord[]
    >(`/agents/${agentKey}/runs?limit=20`);
    return Array.isArray(res) ? res : (res.items ?? []);
  };

  const importOpportunity = async (input: {
    url?: string;
    description?: string;
  }) => {
    const created = await apiRequest<OpportunityRecord>("/opportunities/import", {
      method: "POST",
      idempotencyKey: createIdempotencyKey("imp"),
      body: JSON.stringify(input),
    });
    setOpportunities((prev) => [created, ...prev]);
    logActivity("Imported opportunity URL", "research");
  };

  return (
    <WorkspaceContext.Provider
      value={{
        user,
        authReady,
        workspaces,
        activeWorkspace,
        role,
        members,
        backendMode,
        canEdit,
        canApproveOrPublish,
        canManageSettings,
        login,
        register,
        logout,
        switchWorkspace,
        createWorkspace,
        inviteMember,
        updateMember,
        contentItems,
        researchReports,
        leads,
        products,
        productSummary,
        intentSummary,
        productsBackendReady,
        businessProfile,
        goals,
        opportunities,
        agents,
        todayPlan,
        v2BackendReady,
        analyticsProviders,
        integrations,
        brand,
        activity,
        dashboardSummary,
        dashboardPriorities,
        isRefreshingData,
        createManualDraft,
        generateContentDraft,
        updateContentItem,
        saveContentItem,
        submitForApproval,
        approveContent,
        rejectContent,
        duplicateContent,
        scheduleContent,
        cancelSchedule,
        publishNow,
        createResearchReport,
        markReportReviewed,
        loadReportSources,
        convertFindingToContent,
        convertFindingToLead,
        createLead,
        updateLeadStage,
        completeLeadFollowUp,
        generateLeadOutreach,
        approveLeadOutreach,
        syncAnalytics,
        connectIntegration,
        refreshIntegration,
        disconnectIntegration,
        updateBrandProfile,
        fetchProducts,
        createProduct,
        updateProduct,
        deleteProduct,
        generateCampaignFromProduct,
        analyzeOnboardingWebsite,
        saveBusinessProfile,
        createGoal,
        discoverOpportunities,
        updateOpportunityStatus,
        convertOpportunityToLead,
        draftProposalFromOpportunity,
        importOpportunity,
        generateGrowthPlan,
        updateGrowthAction,
        runAgent,
        fetchAgentRuns,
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
