import Link from "next/link";
import { ArrowRight, Calendar, Clock, Sparkles } from "lucide-react";
import type { BlogDTO } from "@/services/blog.service";

function formatDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export function BlogCard({ post }: { post: BlogDTO }) {
  const dateText = formatDate(post.publishedAt || post.createdAt);

  return (
    <Link href={`/blog/${post.slug}`} className="group block h-full">
      <article className="bg-card relative flex h-full flex-col overflow-hidden rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:border-sky-500/40 hover:shadow-xl">
        <div className="relative h-48 w-full overflow-hidden border-b bg-linear-to-br from-sky-500/15 via-indigo-500/10 to-fuchsia-500/15">
          {post.coverImage ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={post.coverImage}
              alt={post.title}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                {post.category}
              </span>
              <p className="text-foreground/70 line-clamp-2 text-lg font-extrabold tracking-tight">
                {post.title}
              </p>
            </div>
          )}
          {post.featured && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-background/90 px-2.5 py-1 text-xs font-semibold text-amber-600 backdrop-blur-md dark:text-amber-400">
              <Sparkles className="size-3" />
              Featured
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-6">
          <div className="text-muted-foreground flex flex-wrap items-center gap-3 text-xs font-medium">
            <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-semibold text-sky-600 dark:text-sky-400">
              {post.category}
            </span>
            {dateText && (
              <span className="flex items-center gap-1">
                <Calendar className="size-3.5" />
                {dateText}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" />
              {post.readTime}
            </span>
          </div>

          <h3 className="text-foreground mt-3 line-clamp-2 text-xl font-bold tracking-tight transition-colors group-hover:text-sky-600 dark:group-hover:text-sky-400">
            {post.title}
          </h3>

          <p className="text-muted-foreground mt-2 line-clamp-3 flex-1 text-sm leading-relaxed">
            {post.excerpt}
          </p>

          <div className="mt-5 flex items-center justify-between gap-2 border-t pt-4">
            <div className="flex flex-wrap gap-1.5">
              {post.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 font-mono text-[11px]"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-sky-600 dark:text-sky-400">
              Read more
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
