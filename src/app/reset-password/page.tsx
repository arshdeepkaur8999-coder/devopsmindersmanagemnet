"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, isLiveBackendConfigured } from "@/lib/api-client";
import { Button, Card, ToastBanner } from "@/components/ui/Primitives";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    if (!t) return;
    const timer = window.setTimeout(() => setToken(t), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      if (isLiveBackendConfigured()) {
        await apiRequest("/auth/reset-password", {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({
            token: token.trim(),
            new_password: newPassword,
          }),
        });
      }
      setMessage("Password updated. Redirecting to sign in...");
      window.setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reset password."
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
            <h1 className="text-xl font-bold text-forest">Set a new password</h1>
            <p className="text-xs text-slate-copy">
              POST /api/v1/auth/reset-password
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
              htmlFor="reset-token"
              className="block text-sm font-medium text-forest mb-1"
            >
              Reset token
            </label>
            <input
              id="reset-token"
              type="text"
              required
              placeholder="Paste token from reset email"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
            />
          </div>

          <div>
            <label
              htmlFor="reset-pass"
              className="block text-sm font-medium text-forest mb-1"
            >
              New password
            </label>
            <input
              id="reset-pass"
              type="password"
              required
              minLength={10}
              placeholder="Minimum 10 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={loading}
            loadingText="Updating password..."
          >
            Reset password
          </Button>
        </form>

        <div className="pt-4 border-t border-border-subtle flex items-center justify-between text-xs text-slate-copy">
          <Link
            href="/login"
            className="font-semibold text-forest underline underline-offset-2"
          >
            Back to sign in
          </Link>
          <Link href="/forgot-password" className="hover:underline">
            Request new link
          </Link>
        </div>
      </Card>
    </div>
  );
}
