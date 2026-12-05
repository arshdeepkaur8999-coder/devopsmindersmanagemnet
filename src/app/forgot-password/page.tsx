"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button, ToastBanner } from "@/components/ui/Primitives";
import { apiRequest, isLiveBackendConfigured } from "@/lib/api-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isLiveBackendConfigured()) {
        await apiRequest("/auth/forgot-password", {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({ email: email.trim() }),
        });
      }
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to start password reset."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your work email and we will send you a one-time reset link."
      footer={
        <div className="flex items-center justify-between text-xs text-slate-copy">
          <Link
            href="/login"
            className="font-semibold text-forest hover:underline underline-offset-2"
          >
            Back to sign in
          </Link>
          <Link
            href="/register"
            className="text-slate-copy hover:text-forest hover:underline underline-offset-2"
          >
            Create workspace
          </Link>
        </div>
      }
    >
      <ToastBanner
        message={error}
        tone="error"
        onDismiss={() => setError(null)}
      />

      {sent ? (
        <div className="p-4 rounded-[12px] bg-soft-green border border-light-green text-sm text-forest space-y-1.5">
          <p className="font-semibold">Check your inbox</p>
          <p className="text-xs text-slate-copy leading-relaxed">
            If an account exists for <strong>{email}</strong>, a password reset
            link has been sent.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="fp-email"
              className="block text-sm font-medium text-forest mb-1.5"
            >
              Work email
            </label>
            <input
              id="fp-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy focus:border-forest"
            />
          </div>

          <Button
            type="submit"
            className="w-full min-h-[44px]"
            loading={loading}
            loadingText="Sending reset link..."
          >
            Send reset link
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
