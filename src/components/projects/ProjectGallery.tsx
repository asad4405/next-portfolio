"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

export function ProjectGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (images.length === 0) return null;

  function step(delta: number) {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return (prev + delta + images.length) % images.length;
    });
  }

  return (
    <div className="space-y-4">
      <h2 className="text-foreground text-2xl font-bold tracking-tight">
        Screenshots &amp; Gallery
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {images.map((src, idx) => (
          <button
            key={`${src}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="bg-muted group relative aspect-video cursor-pointer overflow-hidden rounded-2xl border text-left transition-all hover:border-sky-500/40 hover:shadow-lg"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${title} screenshot ${idx + 1}`}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute right-3 bottom-3 inline-flex size-8 items-center justify-center rounded-full border bg-background/85 text-foreground opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
              <Expand className="size-3.5" />
            </span>
          </button>
        ))}
      </div>

      <Dialog
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent className="max-w-4xl p-2 sm:max-w-4xl">
          <DialogTitle className="sr-only">
            {title} screenshot preview
          </DialogTitle>
          {activeIndex !== null && (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images[activeIndex]}
                alt={`${title} screenshot ${activeIndex + 1}`}
                className="max-h-[80dvh] w-full rounded-lg object-contain"
              />
              {images.length > 1 && (
                <div className="mt-2 flex items-center justify-between px-2 pb-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => step(-1)}
                  >
                    <ChevronLeft className="size-4" />
                    Prev
                  </Button>
                  <span className="text-muted-foreground text-xs font-medium">
                    {activeIndex + 1} / {images.length}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => step(1)}
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
