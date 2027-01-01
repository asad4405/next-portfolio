"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[App Error]", error);
  }, [error]);

  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  return (
    <main className="relative isolate flex min-h-dvh flex-1 items-center justify-center overflow-hidden px-6 py-20">
      <div className="absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-rose-500/15 blur-3xl" />
      <div className="absolute -right-24 -bottom-24 -z-10 size-96 rounded-full bg-indigo-500/15 blur-3xl" />

      <Card className="bg-card/85 w-full max-w-lg items-center gap-6 rounded-3xl border p-8 text-center shadow-xl ring-0 backdrop-blur-md sm:p-10">
        <div className="bg-destructive/10 text-destructive grid size-16 place-items-center rounded-2xl">
          <AlertTriangle className="size-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
            Something went wrong
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
            An unexpected error occurred while loading this page. Please try
            again or return to the homepage.
          </p>
          {digest && (
            <p className="text-muted-foreground font-mono text-xs">
              Error ID: {digest}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            onClick={() => retry()}
            className="h-11 rounded-full bg-linear-to-r from-sky-500 to-indigo-600 px-6 font-semibold text-white"
          >
            <RotateCcw className="size-4" />
            Try Again
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-11 rounded-full px-6"
            render={<Link href="/" />}
          >
            <Home className="size-4" />
            Go Home
          </Button>
        </div>
      </Card>
    </main>
  );
}
