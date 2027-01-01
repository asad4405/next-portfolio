"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, LayoutDashboard, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[Dashboard Error]", error);
  }, [error]);

  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <Card className="w-full max-w-md items-center gap-5 rounded-2xl border p-8 text-center ring-0">
        <div className="bg-destructive/10 text-destructive grid size-14 place-items-center rounded-2xl">
          <AlertTriangle className="size-7" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold tracking-tight">
            Dashboard section failed
          </h2>
          <p className="text-muted-foreground text-sm">
            Something went wrong while loading this dashboard view. Try again or
            go back to Overview.
          </p>
          {digest && (
            <p className="text-muted-foreground font-mono text-xs">
              Error ID: {digest}
            </p>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Button onClick={() => retry()}>
            <RotateCcw className="size-4" />
            Try Again
          </Button>
          <Button variant="outline" render={<Link href="/dashboard" />}>
            <LayoutDashboard className="size-4" />
            Overview
          </Button>
        </div>
      </Card>
    </div>
  );
}
