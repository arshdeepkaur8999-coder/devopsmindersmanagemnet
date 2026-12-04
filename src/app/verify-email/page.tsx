"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiRequest, isLiveBackendConfigured } from "@/lib/api-client";
import { Button, Card, ToastBanner } from "@/components/ui/Primitives";

export default function VerifyEmailPage() {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const verifyWithToken = async (tok: string) => {
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      if (isLiveBackendConfigured()) {
        await apiRequest("/auth/verify-email", {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({ token: tok.trim() }),
        });
      }
      setMessage("Email verified successfully. You can now sign in.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Email verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    if (!t) return;
    const timer = window.setTimeout(() => {
      setToken(t);
      void verifyWithToken(t);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await verifyWithToken(token);
  };

  return (
    <div className="min-h-screen bg-offwhite flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-[12px] bg-white border border-border-subtle p-1 flex items-center justify-center shrink-0">
            <Image
              src="/devopsminders-logo.jpg"
              alt="DevOpsMinders logo"
              width={36}
              height={36}
              className="w-full h-full object-contain rounded-[8px]"
              priority
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-forest">Verify your email</h1>
            <p className="text-xs text-slate-copy">
              POST /api/v1/auth/verify-email
            </p>
          </div>
        </div>

        <ToastBanner
          message={message}
          tone="success"
          onDismiss={() => setMessage(null)}
        />
        <ToastBanner
          message={error}
          tone="error"
          onDismiss={() => setError(null)}
        />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="verify-token"
              className="block text-sm font-medium text-forest mb-1"
            >
              Verification token
            </label>
            <input
              id="verify-token"
              type="text"
              required
              placeholder="Paste verification token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={loading}
            loadingText="Verifying..."
          >
            Verify email
          </Button>
        </form>

        <div className="pt-4 border-t border-border-subtle flex items-center justify-between text-xs text-slate-copy">
          <Link
            href="/login"
            className="font-semibold text-forest underline underline-offset-2"
          >
            Continue to sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}
