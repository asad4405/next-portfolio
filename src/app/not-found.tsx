import Link from "next/link";
import { ArrowLeft, BookOpen, FolderKanban, Home, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { gradientText } from "@/data/portfolio";

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-dvh flex-1 items-center justify-center overflow-hidden px-6 py-20">
      <div className="absolute -top-24 -left-24 -z-10 size-96 animate-float rounded-full bg-sky-500/20 blur-3xl motion-reduce:animate-none" />
      <div className="absolute -right-24 -bottom-24 -z-10 size-96 animate-float-slow rounded-full bg-fuchsia-500/15 blur-3xl motion-reduce:animate-none" />

      <Card className="bg-card/85 w-full max-w-lg items-center gap-6 rounded-3xl border p-8 text-center shadow-xl ring-0 backdrop-blur-md sm:p-10">
        <div className="grid size-16 place-items-center rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
          <SearchX className="size-8" />
        </div>

        <div className="space-y-2">
          <p className={`text-6xl font-extrabold tracking-tight sm:text-7xl ${gradientText}`}>
            404
          </p>
          <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
            Page not found
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
            The page you&apos;re looking for doesn&apos;t exist, was moved, or
            may have been removed.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Button
            size="lg"
            className="h-11 rounded-full bg-linear-to-r from-sky-500 to-indigo-600 px-6 font-semibold text-white"
            render={<Link href="/" />}
          >
            <Home className="size-4" />
            Go Home
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-11 rounded-full px-5"
            render={<Link href="/projects" />}
          >
            <FolderKanban className="size-4" />
            Projects
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-11 rounded-full px-5"
            render={<Link href="/blog" />}
          >
            <BookOpen className="size-4" />
            Blog
          </Button>
        </div>

        <Link
          href="/connect"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          Need help? Contact me
        </Link>
      </Card>
    </main>
  );
}
