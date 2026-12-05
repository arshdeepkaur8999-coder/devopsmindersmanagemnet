"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button, ToastBanner } from "@/components/ui/Primitives";
import { apiRequest, isLiveBackendConfigured } from "@/lib/api-client";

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
    <AuthLayout
      title="Verify your email"
      subtitle="Confirm your email address to activate all workspace permissions."
      footer={
        <div className="flex items-center justify-between text-xs text-slate-copy">
          <span>Already verified?</span>
          <Link
            href="/login"
            className="font-semibold text-forest hover:underline underline-offset-2"
          >
            Continue to sign in
          </Link>
        </div>
      }
    >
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
            className="block text-sm font-medium text-forest mb-1.5"
          >
            Verification code
          </label>
          <input
            id="verify-token"
            type="text"
            required
            placeholder="Paste verification code from your email"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy focus:border-forest"
          />
        </div>

        <Button
          type="submit"
          className="w-full min-h-[44px]"
          loading={loading}
          loadingText="Verifying..."
        >
          Verify email
        </Button>
      </form>
    </AuthLayout>
  );
}
