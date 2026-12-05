"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button, ToastBanner } from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useWorkspace();
  const [name, setName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(
        name.trim(),
        email.trim(),
        password,
        workspaceName.trim()
      );
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create workspace."
      );
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your workspace"
      subtitle="Set up your organization account to start managing content, research, and leads."
      footer={
        <div className="flex items-center justify-between text-xs text-slate-copy">
          <span>Already have an account?</span>
          <Link
            href="/login"
            className="font-semibold text-forest hover:underline underline-offset-2"
          >
            Sign in
          </Link>
        </div>
      }
    >
      <ToastBanner
        message={error}
        tone="error"
        onDismiss={() => setError(null)}
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="reg-name"
              className="block text-sm font-medium text-forest mb-1.5"
            >
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy focus:border-forest"
            />
          </div>

          <div>
            <label
              htmlFor="reg-ws"
              className="block text-sm font-medium text-forest mb-1.5"
            >
              Company / Workspace
            </label>
            <input
              id="reg-ws"
              type="text"
              required
              placeholder="Your company name"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy focus:border-forest"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-sm font-medium text-forest mb-1.5"
          >
            Work email
          </label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy focus:border-forest"
          />
        </div>

        <div>
          <label
            htmlFor="reg-pass"
            className="block text-sm font-medium text-forest mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="reg-pass"
              type={showPassword ? "text" : "password"}
              required
              minLength={10}
              autoComplete="new-password"
              placeholder="Minimum 10 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
          <p className="text-xs text-muted-copy mt-1">
            Use at least 10 characters for workspace security.
          </p>
        </div>

        <Button
          type="submit"
          className="w-full min-h-[44px]"
          loading={loading}
          loadingText="Creating workspace..."
        >
          Create workspace
        </Button>
      </form>
    </AuthLayout>
  );
}
