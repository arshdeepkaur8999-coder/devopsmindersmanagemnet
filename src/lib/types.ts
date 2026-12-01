export type StatusTone = "success" | "warning" | "error" | "neutral";

export type ScreenStateMode =
  | "ready"
  | "loading"
  | "empty"
  | "error"
  | "permission-denied";

export type ContentStatus = "Draft" | "In Review" | "Approved" | "Scheduled" | "Published";

export interface ContentDraft {
  id: string;
  title: string;
  topic: string;
  audience: string;
  platform: "LinkedIn" | "X" | "Blog" | "Newsletter";
  format: "Post" | "Carousel" | "Thread" | "Article";
  tone: "Executive" | "Technical" | "Conversational" | "Educational";
  cta: string;
  body: string;
  status: ContentStatus;
  updatedAt: string;
  author: string;
}

export type CalendarStatus = "Scheduled" | "Approved" | "Published" | "Failed";

export interface CalendarPost {
  id: string;
  title: string;
  platform: "LinkedIn" | "X" | "Blog" | "Newsletter";
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  status: CalendarStatus;
  owner: string;
  excerpt: string;
  failureReason?: string;
}

export interface ResearchEvidence {
  id: string;
  fact: string;
  sourceName: string;
  sourceUrl: string;
  retrievedAt: string;
  evidenceLevel: "High" | "Medium" | "Directional";
}

export interface ResearchBrief {
  id: string;
  title: string;
  market: string;
  segment: string;
  createdAt: string;
  summary: string;
  evidence: ResearchEvidence[];
  aiRecommendations: string[];
}

export type LeadStage = "New" | "Qualified" | "Contacted" | "Proposal" | "Won";

export interface LeadRecord {
  id: string;
  name: string;
  company: string;
  role: string;
  source: string;
  verifiedNeed: string;
  fitRationale: string;
  owner: string;
  stage: LeadStage;
  nextFollowUp: string;
  overdue?: boolean;
  outreachDraft: string;
  outreachApproved: boolean;
  notes: { date: string; text: string }[];
}

export interface AnalyticsProviderSummary {
  id: string;
  provider: string;
  connected: boolean;
  lastSynced?: string;
  impressions?: number;
  enquiries?: number;
  conversionRate?: string;
  pipelineValue?: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: "Social" | "AI Provider" | "CRM";
  status: "Connected" | "Not Connected" | "Action Required";
  accountLabel?: string;
  permissions: string[];
  oauthStartPath: string;
}

export interface BrandProfile {
  companyName: string;
  tagline: string;
  primaryAudience: string;
  voiceGuidelines: string;
  defaultCta: string;
  timezone: string;
}
