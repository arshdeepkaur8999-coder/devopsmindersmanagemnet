"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  Compass,
  Loader2,
  RotateCcw,
  SendHorizontal,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import type { AssistantChatResponse } from "@/lib/api-types";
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
      <path d="M20 7.5V11" stroke="#D4F358" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="6.5" r="2" fill="#D4F358" />
      <rect x="6.5" y="18" width="2.5" height="7" rx="1.25" fill="#D4F358" fillOpacity="0.85" />
      <rect x="31" y="18" width="2.5" height="7" rx="1.25" fill="#D4F358" fillOpacity="0.85" />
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
      <rect x="12.5" y="16" width="15" height="7.5" rx="3.75" fill="#0B1C16" />
      <circle cx="16.5" cy="19.75" r="1.75" fill="#D4F358" />
      <circle cx="23.5" cy="19.75" r="1.75" fill="#D4F358" />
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

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  title?: string;
  body?: string;
  steps?: string[];
  actions?: NavAction[];
  navigatedTo?: string;
  isError?: boolean;
}

const ROUTE_LABELS: Record<string, string> = {
  "/dashboard": "Home",
  "/opportunities": "Discover",
  "/agents": "AI Team",
  "/products": "Products",
  "/content": "Create",
  "/calendar": "Calendar",
  "/research": "Market Research",
  "/leads": "Pipeline",
  "/analytics": "Growth",
  "/settings": "Settings",
  "/onboarding": "Onboarding",
};

const QUICK_PROMPTS = [
  "Summarize my workspace",
  "How do I publish content?",
  "What products do we have?",
  "How do I track leads?",
];

export function GrowthOSChatbot() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, activeWorkspace } = useWorkspace();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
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
      body: `Connected to ${activeWorkspace.name} (${currentPageLabel}). Ask anything about your products, content, leads, or workflows.`,
      actions: [
        { label: "Overview", href: "/dashboard" },
        { label: "Products", href: "/products" },
        { label: "Content Studio", href: "/content" },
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
  }, [visibleMessages.length, isSending, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    window.addEventListener("open-growthos-chat", onOpen);
    return () => window.removeEventListener("open-growthos-chat", onOpen);
  }, []);

  const navigateTo = (href: string) => {
    router.push(href);
    setIsOpen(false);
  };

  const normalizeSuggestedRoute = (route?: string | null): string | null => {
    if (!route) return null;
    if (route === "/settings/integrations") return "/settings";
    return ROUTE_LABELS[route] ? route : null;
  };

  const handleSend = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: nextId("user"),
      role: "user",
      body: trimmed,
    };
    if (!textToSend) setInput("");

    const priorTurns = messages
      .filter((m) => !m.isError)
      .slice(-10)
      .map((m) => ({
        role: m.role,
        content: m.body ?? m.title ?? "",
      }));

    setMessages((prev) =>
      prev.length === 0 ? [welcomeMessage, userMsg] : [...prev, userMsg]
    );
    setIsSending(true);

    try {
      const res = await apiRequest<AssistantChatResponse>("/assistant/chat", {
        method: "POST",
        body: JSON.stringify({
          message: trimmed,
          current_route: pathname,
          history: priorTurns,
        }),
      });

      const mappedRoute = normalizeSuggestedRoute(res.suggested_route);
      const aiReply: ChatMessage = {
        id: nextId("msg"),
        role: "assistant",
        title: "GrowthOS AI",
        body: res.reply,
        steps: res.steps && res.steps.length > 0 ? res.steps : undefined,
        actions: mappedRoute
          ? [
              {
                label: `Open ${ROUTE_LABELS[mappedRoute] ?? "Page"}`,
                href: mappedRoute,
              },
            ]
          : undefined,
      };
      setMessages((prev) => [...prev, aiReply]);
    } catch (err) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : "Unable to reach /api/v1/assistant/chat.";
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("err"),
          role: "assistant",
          isError: true,
          title: "AI Assistant Error",
          body: errorMsg,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Chat with GrowthOS AI"
          className="fixed bottom-16 right-3 md:bottom-5 md:right-5 z-40 inline-flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-[#112A22] text-white text-xs sm:text-sm font-semibold shadow-[0_12px_32px_rgba(17,42,34,0.3)] hover:bg-[#193B30] active:scale-[0.98] transition-all border border-white/15 cursor-pointer"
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

                    <div
                      className={`rounded-[14px] rounded-tl-[4px] p-3.5 shadow-xs space-y-2.5 break-words [overflow-wrap:anywhere] border ${
                        msg.isError
                          ? "bg-[#FDECEC] border-[#F4C2C2] text-[#9E2A2B]"
                          : "bg-white border-[#E1E6E3]"
                      }`}
                    >
                      {msg.title && (
                        <div className="flex items-center gap-1.5">
                          {msg.isError && (
                            <AlertCircle className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                          )}
                          <p
                            className={`text-[13px] font-semibold leading-snug ${
                              msg.isError ? "text-[#9E2A2B]" : "text-[#112A22]"
                            }`}
                          >
                            {msg.title}
                          </p>
                        </div>
                      )}
                      {msg.body && (
                        <p
                          className={`text-[12.5px] leading-[1.55] whitespace-pre-line ${
                            msg.isError ? "text-[#9E2A2B]" : "text-[#4A5A53]"
                          }`}
                        >
                          {msg.body}
                        </p>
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
                            onClick={() => navigateTo(act.href)}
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
            {isSending && (
              <div className="flex items-center gap-2.5">
                <GrowthOSRobotAvatar className="w-7 h-7 shrink-0" />
                <div className="inline-flex items-center gap-2 rounded-[14px] rounded-tl-[4px] bg-white border border-[#E1E6E3] px-3.5 py-2.5 text-xs text-[#4A5A53]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#112A22]" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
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
            <div className="flex items-center gap-2 rounded-[12px] border border-[#DCE3DF] bg-[#F7F9F7] pl-3.5 pr-1.5 py-1.5 focus-within:border-[#112A22] focus-within:ring-2 focus-within:ring-[#112A22]/10 transition-all">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask GrowthOS AI..."
                style={{ outline: "none", boxShadow: "none" }}
                className="flex-1 min-w-0 !bg-transparent !border-0 !shadow-none !outline-none py-1 text-[13px] text-[#112A22] placeholder:text-[#788780]"
              />
              <button
                type="submit"
                disabled={!input.trim() || isSending}
                aria-label="Send message"
                className={`w-8 h-8 rounded-[9px] flex items-center justify-center transition-all shrink-0 ${
                  input.trim() && !isSending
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
