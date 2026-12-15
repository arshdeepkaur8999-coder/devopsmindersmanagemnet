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
  workspace_id?: string;
  title: string;
  topic?: string;
  audience?: string;
  platform: Platform;
  format: ContentFormat;
  tone?: string;
  call_to_action?: string | null;
  body: string;
  status: ContentStatus;
  ai_generated: boolean;
  requires_review: boolean;
  metadata?: Record<string, unknown> | null;
  creator_id?: string | null;
  reviewer_comment?: string | null;
  scheduled_at?: string | null;
  published_at?: string | null;
  integration_id?: string | null;
  publish_error_code?: string | null;
  publish_error_message?: string | null;
  failure_reason?: string | null;
  author_name?: string;
  created_at?: string;
  updated_at: string;
  versions?: {
    version_number: number;
    title_snapshot: string;
    body_snapshot: string;
    editor_id: string;
    created_at: string;
  }[];
  approvals?: {
    id: string;
    status: string;
    submitted_by: string;
    reviewed_by?: string | null;
    comment?: string | null;
    version_number: number;
    created_at: string;
    reviewed_at?: string | null;
  }[];
}

export interface CalendarItem {
  id: string;
  content_id?: string;
  title: string;
  platform: Platform;
  format?: ContentFormat;
  status: ContentStatus;
  scheduled_at: string;
  published_at?: string | null;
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
  workspace_id?: string;
  topic?: string;
  query?: string;
  market: string;
  time_window_days?: number;
  constraints?: string | null;
  status: "queued" | "running" | "completed" | "failed";
  error_code?: string | null;
  source_count?: number;
  summary?: string;
  analysis?: {
    ai_generated?: boolean;
    status?: string;
    summary?: string;
    findings?: { claim: string; source_ids?: string[] }[];
    recommendations?: string[];
    model?: string;
  } | null;
  sources?: ResearchSource[];
  ai_recommendations?: string[];
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  created_at: string;
  completed_at?: string | null;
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
  workspace_id?: string;
  contact_name: string;
  company: string;
  email?: string | null;
  role_title?: string | null;
  website?: string | null;
  industry?: string | null;
  source?: string | null;
  verified_need?: string | null;
  fit_rationale?: string | null;
  owner_id?: string | null;
  owner_name?: string | null;
  research_report_id?: string | null;
  status: LeadStage;
  next_follow_up_at: string | null;
  overdue?: boolean;
  outreach_draft?: string | null;
  outreach_approved?: boolean;
  activities?: LeadActivity[];
  created_at?: string;
  updated_at?: string;
}

export interface OutreachDraftOut {
  activity?: LeadActivity;
  subject?: string;
  body?: string;
  status?: string;
  ai_generated?: boolean;
  requires_review?: boolean;
  lead?: LeadRecord;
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
  account_id?: string | null;
  display_name: string;
  category?: "Social" | "Analytics & CRM" | "AI Provider";
  status: IntegrationStatus;
  status_reason?: string | null;
  expires_at?: string | null;
  capabilities?: string[];
  account_label?: string | null;
  scopes: string[];
  connect_endpoint?: string;
  created_at?: string;
}

export interface ProviderInfo {
  provider: string;
  display_name: string;
  capabilities?: string[];
  platforms?: string[];
  connectable?: boolean;
  category?: "Social" | "Analytics & CRM" | "AI Provider";
  available?: boolean;
}

export interface IntegrationList {
  items: IntegrationRecord[];
  providers: ProviderInfo[];
}

export interface BrandProfile {
  id?: string | null;
  workspace_id?: string;
  company_name?: string;
  tagline?: string;
  logo_asset_id?: string | null;
  logo_url?: string | null;
  website: string | null;
  services: string[];
  audience: string | null;
  tone: string | null;
  default_cta: string | null;
  brand_guidelines?: string | null;
  timezone?: string;
  updated_at?: string | null;
}

export interface ProductRecord {
  id: string;
  workspace_id?: string;
  sku: string;
  title: string;
  category: string;
  price: string | number;
  currency: string;
  image_url?: string | null;
  thumbnail_url?: string | null;
  photo_url?: string | null;
  image?: string | null;
  product_url: string;
  description?: string | null;
  in_stock: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryStock {
  category: string;
  total: number;
  in_stock: number;
}

export interface ProductSummary {
  total_products: number;
  in_stock: number;
  out_of_stock: number;
  categories: CategoryStock[];
}

export interface UploadOut {
  id: string;
  url: string;
  mime_type: string;
  size_bytes: number;
}

export interface IntentSummaryItem {
  product_id: string;
  title: string;
  category?: string;
  views: number;
  searches?: number;
  clicks: number;
  carts?: number;
  intent_score?: number;
  top_platform?: Platform | string | null;
}

export interface IntentSummaryResponse {
  items?: IntentSummaryItem[];
  top_products?: IntentSummaryItem[];
  totals?: Record<string, number>;
  unique_visitors?: number;
  by_platform?: Record<string, number>;
  by_event_type?: Record<string, number>;
}

export interface AssistantChatResponse {
  reply: string;
  steps?: string[];
  suggested_route?: string | null;
}

// GrowthOS AI 2.0 Contracts
export interface BusinessProfile {
  id?: string;
  workspace_id?: string;
  website?: string | null;
  services: string[];
  customer_segments: string[];
  markets: string[];
  language?: string;
  exclusions?: string[];
  goal?: string | null;
  min_project_value?: number | null;
  currency?: string;
  confirmed?: boolean;
  confirmed_at?: string | null;
  version?: number;
}

export interface GoalRecord {
  id: string;
  workspace_id?: string;
  type: string;
  title?: string;
  target_value?: number | null;
  currency?: string | null;
  period_start?: string | null;
  period_end?: string | null;
  status: "active" | "paused" | "completed";
  created_at?: string;
}

export interface OpportunityEvidence {
  excerpt: string;
  source_url: string;
  retrieved_at?: string;
}

export interface OpportunityRecord {
  id: string;
  workspace_id?: string;
  title?: string;
  company?: string;
  type: "explicit_request" | "inferred_signal";
  fit_score: number;
  confidence: "low" | "medium" | "high";
  source_url: string;
  published_at?: string | null;
  retrieved_at: string;
  fit_reasons: string[];
  suggested_service?: string | null;
  limitations?: string | null;
  region?: string | null;
  status: "new" | "saved" | "reviewed" | "dismissed" | "converted";
  evidence: OpportunityEvidence[];
}

export interface AgentInfo {
  key:
    | "growth_manager"
    | "business_hunter"
    | "market_analyst"
    | "content_creator"
    | "sales_assistant"
    | "performance_analyst";
  name: string;
  role: string;
  capability: string;
  available: boolean;
  last_run_at?: string | null;
  last_status?: "queued" | "running" | "succeeded" | "partial" | "failed" | null;
}

export interface AgentRunRecord {
  id: string;
  agent_key: AgentInfo["key"];
  status: "queued" | "running" | "succeeded" | "partial" | "failed";
  summary?: string | null;
  error_code?: string | null;
  cost?: number | null;
  tokens?: number | null;
  started_at?: string;
  ended_at?: string | null;
}

export interface GrowthActionRecord {
  id: string;
  type: string;
  title?: string;
  entity_ref?: string | null;
  reason: string;
  priority: "high" | "medium" | "low";
  due_at?: string | null;
  status: "pending" | "completed" | "dismissed" | "snoozed";
}

export interface GrowthPlanRecord {
  id: string;
  date: string;
  goal_id?: string | null;
  status: "ready" | "generating" | "failed";
  actions: GrowthActionRecord[];
}

export interface ProposalRecord {
  id: string;
  lead_id?: string | null;
  opportunity_id?: string | null;
  title?: string;
  body: string;
  version: number;
  source_refs?: string[];
  status: "draft" | "awaiting_approval" | "approved" | "rejected";
  requires_review?: boolean;
  created_at?: string;
}
