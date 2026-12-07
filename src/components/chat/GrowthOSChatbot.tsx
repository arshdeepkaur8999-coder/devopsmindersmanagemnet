"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Compass,
  RotateCcw,
  SendHorizontal,
  X,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

function GrowthOSRobotAvatar({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Background badge */}
      <rect width="40" height="40" rx="12" fill="#112A22" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="11.25"
        stroke="#D4F358"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      {/* Antenna */}
      <path
        d="M20 7.5V11"
        stroke="#D4F358"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="6.5" r="2" fill="#D4F358" />
      {/* Side ear nodes */}
      <rect x="6.5" y="18" width="2.5" height="7" rx="1.25" fill="#D4F358" fillOpacity="0.85" />
      <rect x="31" y="18" width="2.5" height="7" rx="1.25" fill="#D4F358" fillOpacity="0.85" />
      {/* Robot head */}
      <rect
        x="9.5"
        y="11.5"
        width="21"
        height="19"
        rx="6"
        fill="#193B30"
        stroke="#FFFFFF"
        strokeOpacity="0.9"
        strokeWidth="1.6"
      />
      {/* Visor */}
      <rect x="12.5" y="16" width="15" height="7.5" rx="3.75" fill="#0B1C16" />
      {/* Glowing lime eyes */}
      <circle cx="16.5" cy="19.75" r="1.75" fill="#D4F358" />
      <circle cx="23.5" cy="19.75" r="1.75" fill="#D4F358" />
      {/* Friendly smile / circuit bar */}
      <path
        d="M16.5 26.5C17.6 27.4 22.4 27.4 23.5 26.5"
        stroke="#D4F358"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface NavAction {
  label: string;
  href: string;
}

interface StatTile {
  label: string;
  value: string;
  sub?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  title?: string;
  body?: string;
  steps?: string[];
  stats?: StatTile[];
  actions?: NavAction[];
  navigatedTo?: string;
}

const ROUTE_LABELS: Record<string, string> = {
  "/dashboard": "Overview",
  "/content": "Content Studio",
  "/calendar": "Calendar",
  "/research": "Market Research",
  "/leads": "Leads & CRM",
  "/analytics": "Analytics",
  "/settings": "Integrations & Settings",
};

const QUICK_PROMPTS = [
  "Workspace status",
  "How to publish?",
  "Go to Leads",
  "Go to Calendar",
  "Setup checklist",
];

export function GrowthOSChatbot() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    activeWorkspace,
    contentItems,
    leads,
    researchReports,
    integrations,
    brand,
    dashboardSummary,
  } = useWorkspace();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const idCounterRef = useRef(0);

  const nextId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  };

  const currentPageLabel = ROUTE_LABELS[pathname] ?? "Workspace";

  const welcomeMessage: ChatMessage = useMemo(
    () => ({
      id: "welcome",
      role: "assistant",
      title: `Hi ${user?.name?.split(" ")[0] ?? "there"}, I'm GrowthOS AI`,
      body: `You're on ${currentPageLabel} in ${activeWorkspace.name}. Ask me to navigate anywhere, check live workspace counts, or guide you step-by-step.`,
      actions: [
        { label: "Overview", href: "/dashboard" },
        { label: "Content Studio", href: "/content" },
        { label: "Calendar", href: "/calendar" },
        { label: "Leads & CRM", href: "/leads" },
      ],
    }),
    [user?.name, currentPageLabel, activeWorkspace.name]
  );

  const visibleMessages = messages.length > 0 ? messages : [welcomeMessage];

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [visibleMessages.length, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  const navigateTo = (href: string, closePanel = true) => {
    router.push(href);
    if (closePanel) {
      setIsOpen(false);
    }
  };

  const buildReply = (rawQuery: string): ChatMessage => {
    const q = rawQuery.toLowerCase().trim();
    const id = nextId("msg");

    const draftCount = contentItems.filter((c) => c.status === "draft").length;
    const awaitingCount = contentItems.filter(
      (c) => c.status === "awaiting_approval"
    ).length;
    const approvedCount = contentItems.filter(
      (c) => c.status === "approved"
    ).length;
    const scheduledCount = contentItems.filter(
      (c) => c.status === "scheduled"
    ).length;
    const publishedCount = contentItems.filter(
      (c) => c.status === "published"
    ).length;
    const connectedIntegrations = integrations.filter(
      (i) => i.status === "connected"
    ).length;
    const followUpsDue =
      dashboardSummary?.leads.follow_ups_due ??
      leads.filter((l) => Boolean(l.next_follow_up_at)).length;

    const wantsNavigation =
      /\b(go to|open|navigate|show page|kholo|jao|le chalo|switch to|visit)\b/.test(
        q
      );

    // 1. Direct Navigation (navigates and closes panel so user sees the page)
    if (wantsNavigation) {
      if (/\b(overview|dashboard|home)\b/.test(q)) {
        navigateTo("/dashboard", true);
        return {
          id,
          role: "assistant",
          navigatedTo: "Overview",
          title: "Overview Dashboard",
          body: `Opened Overview for ${activeWorkspace.name}.`,
          stats: [
            { label: "Drafts", value: String(draftCount) },
            { label: "Approved", value: String(approvedCount) },
            { label: "Total Leads", value: String(leads.length) },
            { label: "Follow-ups Due", value: String(followUpsDue) },
          ],
          actions: [{ label: "Content Studio", href: "/content" }],
        };
      }
      if (/\b(content|studio|draft|post)\b/.test(q)) {
        navigateTo("/content", true);
        return {
          id,
          role: "assistant",
          navigatedTo: "Content Studio",
          title: "Content Studio Guide",
          body: "Create, edit, and approve workspace posts here:",
          steps: [
            "Click Manual draft to enter Title, Platform, and Body.",
            "Edit copy anytime and click Save to store changes.",
            "Click Submit for Approval, then Approve to unlock scheduling.",
          ],
          actions: [{ label: "Go to Calendar", href: "/calendar" }],
        };
      }
      if (/\b(calendar|schedule|publishing)\b/.test(q)) {
        navigateTo("/calendar", true);
        return {
          id,
          role: "assistant",
          navigatedTo: "Calendar",
          title: "Publishing Calendar",
          body: "Manage your scheduled queue and timezones:",
          steps: [
            "Select an approved post from the list.",
            "Pick a date & time and confirm Schedule.",
            "Use Reschedule or Cancel anytime without losing the draft.",
          ],
          actions: [{ label: "Content Studio", href: "/content" }],
        };
      }
      if (/\b(lead|leads|crm|follow)\b/.test(q)) {
        navigateTo("/leads", true);
        return {
          id,
          role: "assistant",
          navigatedTo: "Leads & CRM",
          title: "Leads & CRM Guide",
          body: "Track prospects and follow-up tasks:",
          steps: [
            "Click Add Lead to save contact, company, and follow-up date.",
            "Select any lead to update stage (new, qualified, contacted, won).",
            "Log calls or notes under Log Activity to keep history updated.",
          ],
          actions: [{ label: "Overview", href: "/dashboard" }],
        };
      }
      if (/\b(research|market|report)\b/.test(q)) {
        navigateTo("/research", true);
        return {
          id,
          role: "assistant",
          navigatedTo: "Market Research",
          title: "Market Research",
          body: `You currently have ${researchReports.length} research report(s) in this workspace. New AI research generation requires a research API key configured on the backend.`,
          actions: [{ label: "Content Studio", href: "/content" }],
        };
      }
      if (/\b(analytics|metric|stats|csv|export)\b/.test(q)) {
        navigateTo("/analytics", true);
        return {
          id,
          role: "assistant",
          navigatedTo: "Analytics",
          title: "Analytics & Exports",
          body: "Switch between 7d, 30d, and 90d ranges and click Export CSV to download workspace metrics.",
          actions: [{ label: "Settings", href: "/settings" }],
        };
      }
      if (
        /\b(setting|settings|brand|integration|team|member|plan|profile)\b/.test(
          q
        )
      ) {
        navigateTo("/settings", true);
        return {
          id,
          role: "assistant",
          navigatedTo: "Integrations & Settings",
          title: "Workspace Settings",
          body: "Manage Integrations, Brand Profile, Team Members, and Plan & Usage from the tabs at the top.",
          steps: [
            "Update Brand Profile with company name, audience, tone, and website.",
            "Check Integrations for connected social/CRM providers.",
          ],
        };
      }
    }

    // 2. Live Workspace Status
    if (
      /\b(status|summary|overview|data|count|kitne|how many|workspace|report|dikhao|batao)\b/.test(
        q
      ) &&
      !/\b(publish|approve|only approved|no connected|ai|linkedin|checklist|setup)\b/.test(
        q
      )
    ) {
      return {
        id,
        role: "assistant",
        title: `${activeWorkspace.name} · Live Status`,
        body: `Role: ${activeWorkspace.role} · Plan: ${activeWorkspace.plan} · ${activeWorkspace.timezone}`,
        stats: [
          {
            label: "Content",
            value: String(contentItems.length),
            sub: `${draftCount} draft · ${approvedCount} approved · ${scheduledCount} scheduled`,
          },
          {
            label: "Leads & CRM",
            value: String(leads.length),
            sub: `${followUpsDue} follow-ups due`,
          },
          {
            label: "Integrations",
            value: `${connectedIntegrations}/${integrations.length}`,
            sub: `${awaitingCount} awaiting · ${publishedCount} published`,
          },
          {
            label: "Brand Profile",
            value: brand.company_name ? "Configured" : "Pending",
            sub: brand.company_name || "Add in Settings",
          },
        ],
        actions: [
          { label: "Content Studio", href: "/content" },
          { label: "Leads & CRM", href: "/leads" },
          { label: "Settings", href: "/settings" },
        ],
      };
    }

    // 3. Publish / Approve / LinkedIn Help
    if (
      /\b(publish|approve|approved|draft|schedule|linkedin|no connected|only approved|error|kyu|kyun|nahi ho)\b/.test(
        q
      )
    ) {
      return {
        id,
        role: "assistant",
        title: "Publishing & Approval Workflow",
        body: "Follow these steps to move a post from draft to scheduled or published:",
        steps: [
          "Create a Manual draft in Content Studio and click Save.",
          "Click Submit for Approval, then Approve (avoid editing after approval, or it may return to draft).",
          "Schedule on Calendar, or use Publish Now once a LinkedIn account is connected in Settings.",
          "Note: Live LinkedIn connect, AI Generate, and Research require backend API keys on Render.",
        ],
        actions: [
          { label: "Content Studio", href: "/content" },
          { label: "Calendar", href: "/calendar" },
          { label: "Settings", href: "/settings" },
        ],
      };
    }

    // 4. Leads Guide
    if (/\b(lead|crm|follow|outreach|client|contact)\b/.test(q)) {
      return {
        id,
        role: "assistant",
        title: "Managing Leads & Follow-ups",
        body: `You currently have ${leads.length} lead(s) and ${followUpsDue} follow-up(s) due.`,
        steps: [
          "Click Add Lead to enter name, company, email, and next follow-up.",
          "Open any lead to move its stage (new → qualified → contacted → won).",
          "Record calls or emails using Log Activity.",
        ],
        actions: [{ label: "Open Leads & CRM", href: "/leads" }],
      };
    }

    // 5. Setup / Brand / CORS Checklist
    if (
      /\b(brand|setting|cors|render|vercel|team|member|integration|profile|checklist|setup)\b/.test(
        q
      )
    ) {
      return {
        id,
        role: "assistant",
        title: "Workspace & Deployment Checklist",
        body: "Everything needed for full live functionality:",
        steps: [
          "Complete Brand Profile (company, audience, tone, services) in Settings.",
          "Backend CORS_ORIGINS on Render must include https://devopsmindersmanagemnet.vercel.app.",
          "AI Drafts & Outreach need OPENAI_API_KEY; LinkedIn Publishing needs LinkedIn OAuth credentials on Render.",
        ],
        actions: [{ label: "Open Settings", href: "/settings" }],
      };
    }

    // 6. Default Help
    return {
      id,
      role: "assistant",
      title: `Need help on ${currentPageLabel}?`,
      body: "Try asking for a page (e.g. 'Go to Leads'), check live workspace counts, or jump directly using the shortcuts below:",
      actions: [
        { label: "Overview", href: "/dashboard" },
        { label: "Content Studio", href: "/content" },
        { label: "Calendar", href: "/calendar" },
        { label: "Leads & CRM", href: "/leads" },
        { label: "Settings", href: "/settings" },
      ],
    };
  };

  const handleSend = (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: nextId("user"),
      role: "user",
      body: trimmed,
    };
    const reply = buildReply(trimmed);

    setMessages((prev) =>
      prev.length === 0 ? [welcomeMessage, userMsg, reply] : [...prev, userMsg, reply]
    );
    if (!textToSend) setInput("");
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Chat with GrowthOS AI"
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-[#112A22] text-white text-xs sm:text-sm font-semibold shadow-[0_12px_32px_rgba(17,42,34,0.3)] hover:bg-[#193B30] active:scale-[0.98] transition-all border border-white/15 cursor-pointer"
        >
          <GrowthOSRobotAvatar className="w-7 h-7 shrink-0" />
          <span className="whitespace-nowrap">Chat with GrowthOS AI</span>
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4F358] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4F358]" />
          </span>
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label="Chat with GrowthOS AI"
          className="fixed inset-x-2 bottom-2 top-14 sm:inset-x-auto sm:top-auto sm:bottom-5 sm:right-5 z-50 sm:w-[400px] md:w-[420px] sm:h-[min(610px,calc(100dvh-2.5rem))] bg-white border border-[#E1E6E3] rounded-[18px] shadow-[0_24px_60px_rgba(17,42,34,0.24)] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#112A22] to-[#1A3B30] text-white px-4 py-3 flex items-center justify-between gap-3 shrink-0 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <GrowthOSRobotAvatar className="w-9 h-9 shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-[13.5px] font-semibold tracking-tight truncate">
                    Chat with GrowthOS AI
                  </p>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#D4F358] shrink-0" />
                </div>
                <p className="text-[11px] text-white/75 truncate">
                  {activeWorkspace.name} · {currentPageLabel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setMessages([])}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="p-2 rounded-[9px] text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                className="p-2 rounded-[9px] text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3.5 sm:px-4 py-4 space-y-4 bg-[#F7F9F7]"
          >
            {visibleMessages.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[84%] rounded-[14px] rounded-br-[4px] bg-[#112A22] text-white px-3.5 py-2.5 text-[13px] leading-[1.5] shadow-xs break-words [overflow-wrap:anywhere]">
                    {msg.body}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <GrowthOSRobotAvatar className="w-7 h-7 shrink-0 mt-0.5 shadow-xs" />
                  <div className="flex-1 min-w-0 space-y-2">
                    {msg.navigatedTo && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D4F358]/40 border border-[#D4F358] text-[#112A22] text-[11px] font-semibold">
                        <Compass className="w-3 h-3 shrink-0" />
                        <span>Opened {msg.navigatedTo}</span>
                      </div>
                    )}

                    <div className="rounded-[14px] rounded-tl-[4px] bg-white border border-[#E1E6E3] p-3.5 shadow-xs space-y-2.5 break-words [overflow-wrap:anywhere]">
                      {msg.title && (
                        <p className="text-[13px] font-semibold text-[#112A22] leading-snug">
                          {msg.title}
                        </p>
                      )}
                      {msg.body && (
                        <p className="text-[12.5px] text-[#4A5A53] leading-[1.55]">
                          {msg.body}
                        </p>
                      )}

                      {msg.stats && msg.stats.length > 0 && (
                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          {msg.stats.map((stat) => (
                            <div
                              key={stat.label}
                              className="rounded-[10px] bg-[#F7F9F7] border border-[#E1E6E3] px-2.5 py-2 min-w-0"
                            >
                              <p className="text-[10.5px] font-medium uppercase tracking-wide text-[#6B7A73] truncate">
                                {stat.label}
                              </p>
                              <p className="text-[14px] font-bold text-[#112A22] leading-tight mt-0.5 truncate">
                                {stat.value}
                              </p>
                              {stat.sub && (
                                <p className="text-[10.5px] text-[#4A5A53] mt-0.5 leading-snug line-clamp-2">
                                  {stat.sub}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {msg.steps && msg.steps.length > 0 && (
                        <ol className="space-y-1.5 pt-0.5">
                          {msg.steps.map((step, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2 text-[12.5px] text-[#112A22]/90 leading-[1.5]"
                            >
                              <span className="w-4 h-4 rounded-full bg-[#112A22]/10 text-[#112A22] text-[10.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {index + 1}
                              </span>
                              <span className="min-w-0">{step}</span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.actions.map((act) => (
                          <button
                            key={`${msg.id}-${act.href}-${act.label}`}
                            type="button"
                            onClick={() => navigateTo(act.href, true)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[9px] bg-white border border-[#DCE3DF] hover:border-[#112A22] hover:bg-[#112A22] hover:text-white text-[#112A22] text-[11.5px] font-medium transition-colors cursor-pointer shadow-2xs"
                          >
                            <span>{act.label}</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            )}
          </div>

          {/* Quick Prompts (wrapped cleanly — no ugly scrollbar) */}
          <div className="px-3.5 py-2.5 border-t border-[#E1E6E3] bg-white flex flex-wrap gap-1.5 shrink-0">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="px-2.5 py-1 rounded-full bg-[#F4F7F5] hover:bg-[#D4F358]/40 border border-[#DCE3DF] text-[11px] font-medium text-[#112A22] transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-[#E1E6E3] bg-white shrink-0"
          >
            <div className="flex items-center gap-2 rounded-[12px] border border-[#DCE3DF] bg-[#F7F9F7] pl-3 pr-1.5 py-1.5 focus-within:border-[#112A22] focus-within:ring-2 focus-within:ring-[#112A22]/10 transition-all">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='Ask anything or "go to leads"...'
                className="flex-1 min-w-0 bg-transparent text-[13px] text-[#112A22] placeholder:text-[#788780] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className={`w-8 h-8 rounded-[9px] flex items-center justify-center transition-all shrink-0 ${
                  input.trim()
                    ? "bg-[#112A22] text-[#D4F358] hover:bg-[#193B30] cursor-pointer shadow-xs"
                    : "bg-[#E4EAE6] text-[#6B7A73] cursor-not-allowed"
                }`}
              >
                <SendHorizontal className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
