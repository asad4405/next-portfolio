"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User cancelled or share unsupported — fall back to clipboard.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked silently.
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="bg-card hover:bg-muted inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors"
    >
      {copied ? (
        <>
          <Check className="size-3.5 text-emerald-500" />
          Link copied
        </>
      ) : (
        <>
          <Share2 className="size-3.5" />
          Share article
        </>
      )}
    </button>
  );
}
