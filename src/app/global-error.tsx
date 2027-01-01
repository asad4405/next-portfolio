"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[Global Error]", error);
  }, [error]);

  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-slate-950 px-6 py-16 font-sans text-slate-100 antialiased">
        <div className="w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-slate-900 p-8 text-center shadow-2xl">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-500/15 text-rose-400">
            <AlertTriangle className="size-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Application error
            </h1>
            <p className="text-sm leading-relaxed text-slate-400">
              A critical error occurred while rendering the application. Please
              retry to recover.
            </p>
            {digest && (
              <p className="font-mono text-xs text-slate-500">
                Error ID: {digest}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-sky-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-sky-400"
          >
            <RotateCcw className="size-4" />
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
