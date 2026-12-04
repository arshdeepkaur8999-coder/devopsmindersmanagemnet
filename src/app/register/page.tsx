"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card, ToastBanner } from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useWorkspace();
  const [name, setName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
              Create your SaaS Workspace
            </h1>
            <p className="text-xs text-slate-copy">
              POST /api/v1/auth/register · Owner role provisioned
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
              htmlFor="reg-name"
              className="block text-sm font-medium text-forest mb-1"
            >
              Your full name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              placeholder="e.g. Arshdeep Kaur"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
            />
          </div>

          <div>
            <label
              htmlFor="reg-ws"
              className="block text-sm font-medium text-forest mb-1"
            >
              Workspace / Company name
            </label>
            <input
              id="reg-ws"
              type="text"
              required
              placeholder="e.g. DevOpsMinders"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-sm font-medium text-forest mb-1"
            >
              Work email
            </label>
            <input
              id="reg-email"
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
              htmlFor="reg-pass"
              className="block text-sm font-medium text-forest mb-1"
            >
              Password
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={10}
              placeholder="Minimum 10 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest placeholder:text-muted-copy"
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={loading}
            loadingText="Creating workspace..."
          >
            Create workspace
          </Button>
        </form>

        <div className="pt-4 border-t border-border-subtle flex items-center justify-between text-xs text-slate-copy">
          <span>Already have an account?</span>
          <Link
            href="/login"
            className="font-semibold text-forest underline underline-offset-2"
          >
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}
