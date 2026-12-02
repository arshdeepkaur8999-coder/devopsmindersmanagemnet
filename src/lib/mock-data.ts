import type {
  AnalyticsProviderSummary,
  BrandProfile,
  CalendarPost,
  ContentDraft,
  IntegrationItem,
  LeadRecord,
  ResearchBrief,
} from "./types";

export const WORKSPACE_TIMEZONE = "Asia/Kolkata (IST, UTC+5:30)";

export const INITIAL_DRAFTS: ContentDraft[] = [
  {
    id: "cnt-101",
    title: "Automating Repetitive Operations with Conversational AI Agents",
    topic: "Conversational AI agents for startup customer & ops workflows",
    audience: "Founders & Operations Leads at growing businesses",
    platform: "LinkedIn",
    format: "Carousel",
    tone: "Executive",
    cta: "Book an AI Discovery Call",
    body: "We Build AI That Works for Your Business.\n\nManual ticket triage and repetitive internal requests slow down growing teams. Here is how our Conversational AI deployments move from proof of concept to production:\n1. Map the highest-volume repetitive workflow first.\n2. Connect an intelligent AI agent with strict human-in-the-loop escalation.\n3. Measure resolution speed and hours saved weekly.\n\nReady to turn your AI idea into a practical business solution? Book an AI Discovery Call.",
    status: "In Review",
    updatedAt: "Dec 2, 2026 · 09:30 AM IST",
    author: "Arshdeep Kaur",
  },
  {
    id: "cnt-102",
    title: "Adaptive Learning & Tutoring Workflows in Education Technology",
    topic: "Practical AI-powered applications for EdTech platforms",
    audience: "EdTech Founders & Product Leaders",
    platform: "Blog",
    format: "Article",
    tone: "Educational",
    cta: "Explore Our AI Solutions",
    body: "DevOpsMinders helps EdTech teams move beyond generic chatbots to reliable AI-powered learning assistants. From proof of concept to production deployment, we focus on measurable student engagement and verified answer accuracy.",
    status: "Draft",
    updatedAt: "Dec 2, 2026 · 09:05 AM IST",
    author: "Haman Thapa",
  },
  {
    id: "cnt-103",
    title: "Cutting Knowledge Lookup Time with AI-Powered Search",
    topic: "AI-powered semantic search over company docs and SOPs",
    audience: "Startup Founders & Product Teams",
    platform: "LinkedIn",
    format: "Post",
    tone: "Technical",
    cta: "Book an AI Discovery Call",
    body: "When teams spend 30+ minutes hunting across scattered PDFs, wikis, and tickets, operational speed stalls. Our AI-Powered Search solution delivers grounded answers with source citations—built for real business workflows.",
    status: "Approved",
    updatedAt: "Dec 1, 2026 · 05:20 PM IST",
    author: "Arshdeep Kaur",
  },
];

export const INITIAL_CALENDAR_POSTS: CalendarPost[] = [
  {
    id: "cal-201",
    title: "Cutting Knowledge Lookup Time with AI-Powered Search",
    platform: "LinkedIn",
    scheduledDate: "2026-12-02",
    scheduledTime: "10:30",
    status: "Scheduled",
    owner: "Arshdeep Kaur",
    excerpt: "How AI-powered search with source citations eliminates repetitive internal lookups.",
  },
  {
    id: "cal-202",
    title: "Proof of Concept to Production: Conversational AI Checklist",
    platform: "X",
    scheduledDate: "2026-12-03",
    scheduledTime: "15:00",
    status: "Failed",
    owner: "Haman Thapa",
    excerpt: "Key guardrails before deploying customer-facing AI agents in production.",
    failureReason: "X OAuth token expired before publish window. Draft preserved safely.",
  },
  {
    id: "cal-203",
    title: "Monthly AI Automation Briefing — EdTech & Conversational AI",
    platform: "Newsletter",
    scheduledDate: "2026-12-05",
    scheduledTime: "09:00",
    status: "Approved",
    owner: "Arshdeep Kaur",
    excerpt: "Case study highlights across Conversational AI, EdTech AI, and AI-Powered Search.",
  },
  {
    id: "cal-204",
    title: "How Startups Automate Repetitive Ops Without Replacing Teams",
    platform: "Blog",
    scheduledDate: "2026-12-08",
    scheduledTime: "11:00",
    status: "Scheduled",
    owner: "Haman Thapa",
    excerpt: "Practical business outcomes from targeted AI agent integration.",
  },
  {
    id: "cal-205",
    title: "We Build AI That Works for Your Business",
    platform: "LinkedIn",
    scheduledDate: "2026-11-29",
    scheduledTime: "11:00",
    status: "Published",
    owner: "Arshdeep Kaur",
    excerpt: "Introducing our three flagship AI solutions for startups and growing businesses.",
  },
];

export const INITIAL_RESEARCH_BRIEFS: ResearchBrief[] = [
  {
    id: "res-301",
    title: "AI Automation & Agent Adoption in Growing Businesses (Q4 2026)",
    market: "Startups & Growing Businesses (20–250 employees)",
    segment: "Conversational AI, EdTech & AI Search",
    createdAt: "Dec 2, 2026 · 08:50 AM IST",
    summary:
      "Growing businesses prefer specialized AI partners who deliver a working proof of concept to production around clear operational bottlenecks rather than broad IT consulting.",
    evidence: [
      {
        id: "ev-1",
        fact: "Customer support triage, internal knowledge search, and student/user onboarding are the top three workflows teams automate first with AI agents.",
        sourceName: "McKinsey State of AI Operations Survey",
        sourceUrl: "https://www.mckinsey.com/capabilities/quantumblack/our-insights",
        retrievedAt: "2026-11-28",
        evidenceLevel: "High",
      },
      {
        id: "ev-2",
        fact: "Buyers evaluate boutique AI agencies on live demonstrations, verifiable case studies, and honest scope clarity rather than inflated vanity metrics.",
        sourceName: "Gartner Emerging Tech Buyer Insights",
        sourceUrl: "https://www.gartner.com/en/insights",
        retrievedAt: "2026-11-26",
        evidenceLevel: "High",
      },
      {
        id: "ev-3",
        fact: "EdTech platforms integrating grounded AI search and guided tutoring see higher weekly learner retention when responses cite curriculum sources.",
        sourceName: "HolonIQ EdTech AI Benchmark",
        sourceUrl: "https://www.holoniq.com/",
        retrievedAt: "2026-11-24",
        evidenceLevel: "Medium",
      },
    ],
    aiRecommendations: [
      "Position DevOpsMinders as a specialized AI development and automation partner with 3 flagship solutions: Conversational AI, EdTech AI, and AI-Powered Search.",
      "Replace generic consultation CTAs with 'Book an AI Discovery Call' and pair every case study with a live demonstration.",
    ],
  },
];

export const INITIAL_LEADS: LeadRecord[] = [
  {
    id: "lead-401",
    name: "Priya Menon",
    company: "BrightPath EdTech",
    role: "Head of Product",
    source: "LinkedIn Inbound · EdTech AI Case Study",
    verifiedNeed: "Wants an AI-powered curriculum search and student Q&A assistant before Q1 intake.",
    fitRationale: "Direct match for our EdTech AI & AI-Powered Search flagship solutions.",
    owner: "Arshdeep Kaur",
    stage: "Qualified",
    nextFollowUp: "2026-11-30",
    overdue: true,
    outreachDraft:
      "Hi Priya — thanks for checking out our EdTech AI work. Since BrightPath is preparing a curriculum-grounded Q&A assistant for Q1, would you like to Book an AI Discovery Call this week to review a live demo?",
    outreachApproved: false,
    notes: [
      { date: "Nov 28, 2026", text: "Requested live demonstration of citation-backed EdTech search." },
    ],
  },
  {
    id: "lead-402",
    name: "Daniel Brooks",
    company: "Northstar Operations",
    role: "COO",
    source: "Market Research Brief #301",
    verifiedNeed: "Automate repetitive customer onboarding and support triage using Conversational AI.",
    fitRationale: "Growing B2B startup looking for proof-of-concept to production AI agent delivery.",
    owner: "Haman Thapa",
    stage: "Contacted",
    nextFollowUp: "2026-12-03",
    overdue: false,
    outreachDraft:
      "Hi Daniel — we help growing businesses automate repetitive onboarding and support triage with reliable Conversational AI agents. Open to a quick AI Discovery Call to walk through a working prototype?",
    outreachApproved: true,
    notes: [
      { date: "Nov 29, 2026", text: "Sent approved intro note via LinkedIn; awaiting reply." },
    ],
  },
  {
    id: "lead-403",
    name: "Sonia Patel",
    company: "DocuFlow Labs",
    role: "Founder",
    source: "Website · Book an AI Discovery Call",
    verifiedNeed: "Build AI-powered semantic search across 12,000+ internal SOPs and client docs.",
    fitRationale: "Exact fit for our AI-Powered Search solution from PoC to production.",
    owner: "Arshdeep Kaur",
    stage: "Proposal",
    nextFollowUp: "2026-12-04",
    overdue: false,
    outreachDraft:
      "Hi Sonia — sharing the PoC-to-production roadmap for your AI-Powered Search deployment, including accuracy benchmarks and timeline.",
    outreachApproved: true,
    notes: [
      { date: "Nov 30, 2026", text: "Delivered PoC scope and live demo walkthrough." },
    ],
  },
];

export const INITIAL_ANALYTICS_PROVIDERS: AnalyticsProviderSummary[] = [
  {
    id: "prov-linkedin",
    provider: "LinkedIn Company Page",
    connected: true,
    lastSynced: "Dec 2, 2026 · 09:30 AM IST",
    impressions: 18420,
    enquiries: 14,
    conversionRate: "3.4%",
    pipelineValue: "$42,000",
  },
  {
    id: "prov-x",
    provider: "X (Twitter)",
    connected: false,
  },
  {
    id: "prov-ga4",
    provider: "Website Analytics (GA4)",
    connected: true,
    lastSynced: "Dec 2, 2026 · 09:25 AM IST",
    impressions: 9640,
    enquiries: 9,
    conversionRate: "2.8%",
    pipelineValue: "$28,500",
  },
  {
    id: "prov-hubspot",
    provider: "HubSpot CRM",
    connected: false,
  },
];

export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  {
    id: "int-linkedin",
    name: "LinkedIn",
    category: "Social",
    status: "Connected",
    accountLabel: "DevOpsMinders Official",
    permissions: ["Read organization analytics", "Publish approved posts"],
    oauthStartPath: "/api/integrations/linkedin/oauth/start",
  },
  {
    id: "int-x",
    name: "X (Twitter)",
    category: "Social",
    status: "Action Required",
    accountLabel: "@devopsminders",
    permissions: ["Publish approved threads", "Read post engagement"],
    oauthStartPath: "/api/integrations/x/oauth/start",
  },
  {
    id: "int-ga4",
    name: "Google Analytics 4",
    category: "CRM",
    status: "Connected",
    accountLabel: "devopsminders.com",
    permissions: ["Read traffic and enquiry conversions"],
    oauthStartPath: "/api/integrations/ga4/oauth/start",
  },
  {
    id: "int-hubspot",
    name: "HubSpot CRM",
    category: "CRM",
    status: "Not Connected",
    permissions: ["Read deal pipeline stages", "Sync attributed revenue"],
    oauthStartPath: "/api/integrations/hubspot/oauth/start",
  },
  {
    id: "int-openai",
    name: "AI Content Engine (Backend Managed)",
    category: "AI Provider",
    status: "Connected",
    accountLabel: "Managed via server-side vault",
    permissions: ["Generate draft copy", "Summarize sourced research"],
    oauthStartPath: "/api/integrations/ai/status",
  },
];

export const INITIAL_BRAND_PROFILE: BrandProfile = {
  companyName: "DevOpsMinders",
  tagline: "We Build AI That Works for Your Business",
  primaryAudience:
    "Startups and growing businesses automating repetitive operations, integrating AI agents, and building AI-powered applications",
  voiceGuidelines:
    "Specialized AI development and automation partner. Focus on business problems, measurable outcomes, and our 3 flagship solutions: Conversational AI, EdTech AI, and AI-Powered Search. Keep all metrics accurate and verifiable.",
  defaultCta: "Book an AI Discovery Call",
  timezone: "Asia/Kolkata",
};
