import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { BlogCard } from "@/components/blog/BlogCard";
import type { BlogDTO } from "@/services/blog.service";

export function BlogSection({ posts }: { posts: BlogDTO[] }) {
  if (posts.length === 0) {
    return null;
  }

  return (
    <section
      id="blog"
      aria-labelledby="blog-heading"
      className="bg-muted/30 relative scroll-mt-20 border-y py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            id="blog-heading"
            eyebrow="05 / Blog"
            title="Latest Articles & Developer Notes"
          />
          <Link
            href="/blog"
            className="bg-card hover:bg-accent group inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-all hover:-translate-y-0.5"
          >
            <BookOpen className="size-4 text-sky-500" />
            View All Articles
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <Reveal key={post._id} delay={i * 100}>
              <BlogCard post={post} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default BlogSection;
