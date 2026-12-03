"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card, ToastBanner } from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function LoginPage() {
  const router = useRouter();
  const { login, backendMode } = useWorkspace();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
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
            <h1 className="text-xl font-bold text-forest">
              Sign in to GrowthOS AI
            </h1>
            <p className="text-xs text-slate-copy">
              Multi-tenant AI growth workspace ·{" "}
              {backendMode === "live" ? "FastAPI Connected" : "Demo Mode"}
            </p>
          </div>
        </div>

        <ToastBanner
          message={error}
          tone="error"
          onDismiss={() => setError(null)}
        />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-forest mb-1"
            >
              Work email
            </label>
            <input
              id="login-email"
              type="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-forest mb-1"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={loading}
            loadingText="Signing in..."
          >
            Sign in
          </Button>
        </form>

        <div className="pt-4 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs text-slate-copy">
          <Link
            href="/forgot-password"
            className="text-slate-copy hover:text-forest underline underline-offset-2"
          >
            Forgot password?
          </Link>
          <Link
            href="/register"
            className="font-semibold text-forest underline underline-offset-2"
          >
            Create workspace account
          </Link>
        </div>
      </Card>
    </div>
  );
}
