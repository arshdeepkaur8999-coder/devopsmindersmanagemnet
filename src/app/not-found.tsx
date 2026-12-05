"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button, Card } from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function NotFoundPage() {
  const { user } = useWorkspace();
  const targetHref = user ? "/dashboard" : "/login";
  const targetLabel = user ? "Go to Dashboard" : "Sign in";

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 sm:p-8 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-[12px] bg-soft-green border border-light-green flex items-center justify-center text-forest">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-bold text-forest">Page not found</h1>
          <p className="text-sm text-slate-copy">
            The route you requested does not exist or you do not have access to
            view it.
          </p>
        </div>
        <div className="pt-2">
          <Link href={targetHref}>
            <Button className="w-full">{targetLabel}</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
