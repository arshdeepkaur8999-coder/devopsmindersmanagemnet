"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button, Card, ToastBanner } from "@/components/ui/Primitives";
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
            <h1 className="text-xl font-bold text-forest">Reset password</h1>
            <p className="text-xs text-slate-copy">
              POST /api/v1/auth/forgot-password
            </p>
          </div>
        </div>

        <ToastBanner
          message={error}
          tone="error"
          onDismiss={() => setError(null)}
        />

        {sent ? (
          <div className="p-4 rounded-[12px] bg-soft-green border border-light-green text-sm text-forest space-y-2">
            <p className="font-semibold">Reset link sent</p>
            <p className="text-xs text-slate-copy">
              If an account exists for <strong>{email}</strong>, a one-time
              password reset link has been sent.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="fp-email"
                className="block text-sm font-medium text-forest mb-1"
              >
                Work email
              </label>
              <input
                id="fp-email"
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={loading}
              loadingText="Sending reset link..."
            >
              Send reset link
            </Button>
          </form>
        )}

        <div className="pt-4 border-t border-border-subtle flex items-center justify-between text-xs text-slate-copy">
          <Link
            href="/login"
            className="font-semibold text-forest underline underline-offset-2"
          >
            Back to Sign in
          </Link>
          <Link
            href="/register"
            className="text-slate-copy hover:text-forest"
          >
            Create workspace
          </Link>
        </div>
      </Card>
    </div>
  );
}
