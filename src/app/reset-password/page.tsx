"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button, ToastBanner } from "@/components/ui/Primitives";
import { apiRequest, isLiveBackendConfigured } from "@/lib/api-client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password to secure your GrowthOS AI account."
      footer={
        <div className="flex items-center justify-between text-xs text-slate-copy">
          <Link
            href="/login"
            className="font-semibold text-forest hover:underline underline-offset-2"
          >
            Back to sign in
          </Link>
          <Link
            href="/forgot-password"
            className="hover:text-forest hover:underline underline-offset-2"
          >
            Request new link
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
            htmlFor="reset-token"
            className="block text-sm font-medium text-forest mb-1.5"
          >
            Reset code
          </label>
          <input
            id="reset-token"
            type="text"
            required
            placeholder="Paste the reset code from your email"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy focus:border-forest"
          />
        </div>

        <div>
          <label
            htmlFor="reset-pass"
            className="block text-sm font-medium text-forest mb-1.5"
          >
            New password
          </label>
          <div className="relative">
            <input
              id="reset-pass"
              type={showPassword ? "text" : "password"}
              required
              minLength={10}
              autoComplete="new-password"
              placeholder="Minimum 10 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[44px] pl-3.5 pr-10 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy focus:border-forest"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-copy hover:text-forest cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full min-h-[44px]"
          loading={loading}
          loadingText="Updating password..."
        >
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}
