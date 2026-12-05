// Backend API v1 TypeScript contracts aligned with GrowthOS AI FastAPI OpenAPI 3.1.0 specification

export type WorkspaceRole = "owner" | "admin" | "editor" | "viewer";

export interface PageResponse<T> {
  items: T[];
  next_cursor: string | null;
}

export interface ApiErrorEnvelope {
  error?: {
    code: string;
    message: string;
    details?: { field: string; issue: string }[];
    request_id?: string;
  };
  detail?:
    | string
    | {
        loc: (string | number)[];
        msg: string;
        type: string;
      }[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  email_verified?: boolean;
  email_verified_at?: string | null;
  created_at?: string;
}

export interface WorkspaceOut {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  plan: string;
  created_at?: string;
}

export interface WorkspaceInfo extends WorkspaceOut {
  role: WorkspaceRole;
}

export interface MembershipOut {
  id: string;
  workspace_id?: string;
  user_id?: string;
  role: WorkspaceRole;
  status: "active" | "suspended" | "invited";
  workspace?: WorkspaceOut | null;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  workspace_name?: string;
  timezone?: string;
}

export interface RegisterResponse {
  user: AuthUser;
  workspace: WorkspaceOut;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface MeResponse {
  user: AuthUser;
  memberships: MembershipOut[];
  active_membership?: MembershipOut | null;
}

export interface WorkspaceMember {
  id: string;
  user_id: string;
  workspace_id?: string;
  name?: string;
  email: string;
  role: WorkspaceRole;
  status: "active" | "suspended" | "invited";
}

export interface MemberInviteRequest {
  email: string;
  role: WorkspaceRole;
}

export interface MemberUpdateRequest {
  role?: WorkspaceRole | null;
  status?: "active" | "suspended" | null;
}

export type Platform = "linkedin" | "instagram" | "facebook" | "website";
export type ContentFormat = "text_post" | "carousel" | "short_article" | "caption";

export type ContentStatus =
  | "draft"
  | "awaiting_approval"
  | "approved"
  | "scheduled"
  | "published"
  | "failed";

export interface ContentItem {
  id: string;
  workspace_id: string;
  title: string;
  topic: string;
  audience: string;
  platform: Platform;
  format: ContentFormat;
  tone: string;
  call_to_action: string | null;
  body: string;
  status: ContentStatus;
  ai_generated: boolean;
  requires_review: boolean;
  reviewer_comment?: string | null;
  scheduled_at?: string | null;
  published_at?: string | null;
  failure_reason?: string | null;
  author_name?: string;
  updated_at: string;
}

export interface CalendarItem {
  id: string;
  content_id: string;
  title: string;
  platform: Platform;
  status: ContentStatus;
  scheduled_at: string;
  integration_id?: string | null;
}

export interface CalendarResponse {
  items: CalendarItem[];
  timezone: string;
  start: string;
  end: string;
  truncated: boolean;
}

export interface ScheduleRequest {
  content_id: string;
  scheduled_at: string;
  integration_id?: string | null;
}

export type EvidenceType =
  | "article"
  | "report"
  | "statistic"
  | "news"
  | "company_site"
  | "other";

export interface ResearchSource {
  id: string;
  source_url: string;
  title: string;
  publisher: string;
  retrieved_at: string;
  excerpt: string;
  evidence_type: EvidenceType;
}

export interface ResearchCreateRequest {
  topic: string;
  market?: string;
  time_window_days?: number;
  constraints?: string;
}

export interface ReportAccepted {
  id: string;
  status: string;
}

export interface ResearchReport {
  id: string;
  workspace_id: string;
  topic: string;
  market: string;
  time_window_days?: number;
  constraints?: string | null;
  status: "queued" | "running" | "completed" | "failed";
  summary: string;
  analysis?: {
    findings?: string[];
    recommendations?: string[];
  };
  sources: ResearchSource[];
  ai_recommendations: string[];
  reviewed_at?: string | null;
  created_at: string;
}

export interface ContentBriefRequest {
  platform: Platform;
  format: ContentFormat;
  title?: string;
}

export interface ResearchLeadRequest {
  company: string;
  contact_name?: string;
  role_title?: string;
  website?: string;
  industry?: string;
  verified_need?: string;
  fit_rationale?: string;
}

export type LeadStage =
  | "new"
  | "researched"
  | "contact_drafted"
  | "contacted"
  | "replied"
  | "qualified"
  | "proposal"
  | "won"
  | "lost";

export interface LeadActivity {
  id: string;
  activity_type: "note" | "call" | "email" | "meeting" | "stage_change";
  notes: string;
  occurred_at: string;
}

export interface LeadRecord {
  id: string;
  workspace_id: string;
  contact_name: string;
  company: string;
  role_title: string;
  website?: string | null;
  industry?: string | null;
  source: string;
  verified_need: string;
  fit_rationale: string;
  owner_name: string;
  status: LeadStage;
  next_follow_up_at: string | null;
  overdue: boolean;
  outreach_draft: string;
  outreach_approved: boolean;
  activities: LeadActivity[];
}

export interface OutreachDraftOut {
  lead_id?: string;
  outreach_draft: string;
  outreach_approved: boolean;
}

export interface DashboardSummary {
  posts: {
    drafts: number;
    awaiting_approval: number;
    scheduled: number;
    source?: string | null;
    as_of?: string | null;
  };
  leads: {
    status?: string;
    new: number;
    qualified: number;
    follow_ups_due: number;
    source?: string | null;
    as_of?: string | null;
  };
  social_metrics: {
    status?: string;
    reach?: number | null;
    source?: string | null;
    as_of?: string | null;
  };
}

export interface PriorityItem {
  type: string;
  priority: "high" | "medium" | "low" | string;
  entity_type: string;
  entity_id: string;
  title: string;
  due_at?: string | null;
  created_at: string;
}

export interface PriorityList {
  items: PriorityItem[];
  as_of: string;
}

export interface ActivityItem {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  actor_user_id?: string | null;
  actor_name?: string;
  summary?: string;
  created_at: string;
  metadata?: Record<string, unknown> | null;
}

export interface AnalyticsProviderSummary {
  id: string;
  provider: string;
  connected: boolean;
  last_synced?: string | null;
  impressions?: number | null;
  enquiries?: number | null;
  conversion_rate?: string | null;
  pipeline_value?: string | null;
}

export type IntegrationStatus = "connected" | "action_required" | "disconnected";

export interface IntegrationRecord {
  id: string;
  provider: string;
  display_name: string;
  category?: "Social" | "Analytics & CRM" | "AI Provider";
  status: IntegrationStatus;
  account_label?: string | null;
  scopes: string[];
  connect_endpoint?: string;
}

export interface ProviderInfo {
  provider: string;
  display_name: string;
  category?: "Social" | "Analytics & CRM" | "AI Provider";
  available?: boolean;
}

export interface IntegrationList {
  items: IntegrationRecord[];
  providers: ProviderInfo[];
}

export interface BrandProfile {
  workspace_id?: string;
  company_name?: string;
  tagline?: string;
  logo_asset_id?: string | null;
  website: string;
  services: string[];
  audience: string;
  tone: string;
  default_cta: string;
  brand_guidelines?: string | null;
  timezone?: string;
}
