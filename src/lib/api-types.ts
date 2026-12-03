// Backend API v1 TypeScript contracts aligned with FastAPI specification

export type WorkspaceRole = "owner" | "admin" | "editor" | "viewer";

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: { field: string; issue: string }[];
    request_id?: string;
  };
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
}

export interface WorkspaceInfo {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  plan: string;
  role: WorkspaceRole;
}

export interface WorkspaceMember {
  id: string;
  user_id: string;
  name: string;
  email: string;
  role: WorkspaceRole;
  status: "active" | "invited";
}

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
  platform: "linkedin" | "instagram" | "facebook" | "website" | "x";
  format: "text_post" | "carousel" | "short_article" | "caption";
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
  author_name: string;
  updated_at: string;
}

export interface ResearchSource {
  id: string;
  source_url: string;
  title: string;
  publisher: string;
  retrieved_at: string;
  excerpt: string;
  evidence_type: "high" | "medium" | "directional";
}

export interface ResearchReport {
  id: string;
  workspace_id: string;
  query: string;
  market: string;
  segment: string;
  status: "queued" | "running" | "completed" | "failed";
  summary: string;
  sources: ResearchSource[];
  ai_recommendations: string[];
  created_at: string;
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

export interface IntegrationRecord {
  id: string;
  provider: "linkedin" | "x" | "ga4" | "hubspot" | "openai";
  display_name: string;
  category: "Social" | "Analytics & CRM" | "AI Provider";
  status: "connected" | "not_connected" | "action_required";
  account_label?: string | null;
  scopes: string[];
  connect_endpoint: string;
}

export interface BrandProfile {
  workspace_id: string;
  company_name: string;
  tagline: string;
  website: string;
  services: string;
  audience: string;
  tone: string;
  default_cta: string;
  timezone: string;
}
