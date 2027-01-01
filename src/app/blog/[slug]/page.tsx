import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Tag, User } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BlogCard } from "@/components/blog/BlogCard";
import { BlogContent } from "@/components/blog/BlogContent";
import { ShareButton } from "@/components/blog/ShareButton";
import {
  normalizeSiteUrl,
  resolveAbsoluteUrl,
} from "@/lib/site-settings-defaults";
import {
  getCachedBlogBySlug,
  getCachedPublishedBlogs,
} from "@/services/blog.service";
import { getCachedSiteSettings } from "@/services/settings.service";

interface BlogDetailProps {
  params: Promise<{ slug: string }>;
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export async function generateMetadata({
  params,
}: BlogDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getCachedBlogBySlug(slug),
    getCachedSiteSettings(),
  ]);

  if (!post) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const metaTitle = post.seo.metaTitle || post.title;
  const metaDescription = post.seo.metaDescription || post.excerpt;
  const ogSource = post.seo.ogImage || post.coverImage || settings.ogImageUrl;
  const ogImage = resolveAbsoluteUrl(baseUrl, ogSource);
  const canonical = post.seo.canonicalUrl || `/blog/${post.slug}`;
  const keywords =
    post.seo.metaKeywords.length > 0 ? post.seo.metaKeywords : post.tags;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords,
    authors: [{ name: post.author || settings.authorName }],
    alternates: {
      canonical,
    },
    robots: post.seo.noIndex
      ? { index: false, follow: true }
      : { index: settings.robotsIndex, follow: settings.robotsFollow },
    openGraph: {
      type: "article",
      url: `${baseUrl}/blog/${post.slug}`,
      siteName: settings.siteName,
      title: metaTitle,
      description: metaDescription,
      locale: settings.locale,
      publishedTime: post.publishedAt || post.createdAt || undefined,
      modifiedTime: post.updatedAt || post.publishedAt || undefined,
      authors: [post.author || settings.authorName],
      tags: post.tags,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: [ogImage],
      creator: settings.twitterHandle || undefined,
    },
  };
}

async function BlogDetailContent({ params }: BlogDetailProps) {
  const { slug } = await params;
  const [post, settings, allPosts] = await Promise.all([
    getCachedBlogBySlug(slug),
    getCachedSiteSettings(),
    getCachedPublishedBlogs(),
  ]);

  if (!post) {
    notFound();
  }

  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const postUrl = `${baseUrl}/blog/${post.slug}`;
  const imageUrl = resolveAbsoluteUrl(
    baseUrl,
    post.seo.ogImage || post.coverImage || settings.ogImageUrl
  );
  const dateText = formatDate(post.publishedAt || post.createdAt);

  const related = allPosts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => {
      const aMatch = a.category === post.category ? 1 : 0;
      const bMatch = b.category === post.category ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${postUrl}#article`,
        headline: post.title,
        description: post.seo.metaDescription || post.excerpt,
        image: imageUrl,
        datePublished: post.publishedAt || post.createdAt || undefined,
        dateModified: post.updatedAt || post.publishedAt || undefined,
        inLanguage: settings.language,
        articleSection: post.category,
        keywords: post.tags.join(", "),
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": postUrl,
        },
        author: {
          "@type": "Person",
          name: post.author || settings.person.name,
          url: `${baseUrl}/`,
        },
        publisher: {
          "@type": "Person",
          name: settings.siteName,
          url: `${baseUrl}/`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${baseUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${baseUrl}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: postUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto w-full max-w-4xl px-6 py-12 sm:py-20">
        {/* Breadcrumb / Back */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/blog"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="size-4" />
            All articles
          </Link>
          <ShareButton title={post.title} />
        </div>

        {/* Article Header */}
        <header className="mt-8 space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
            <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 font-semibold text-sky-600 dark:text-sky-400">
              {post.category}
            </span>
            {dateText && (
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Calendar className="size-3.5" />
                {dateText}
              </span>
            )}
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {post.readTime}
            </span>
            <span className="text-muted-foreground flex items-center gap-1.5">
              <User className="size-3.5" />
              {post.author}
            </span>
          </div>

          <h1 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            {post.title}
          </h1>

          <p className="text-muted-foreground text-lg leading-relaxed sm:text-xl">
            {post.excerpt}
          </p>
        </header>

        {/* Cover Image */}
        {post.coverImage && (
          <div className="mt-8 overflow-hidden rounded-3xl border shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt={post.title}
              className="max-h-120 w-full object-cover"
            />
          </div>
        )}

        {/* Full Blog Content */}
        <div className="mt-10 border-t pt-8">
          <BlogContent content={post.content} />
        </div>

        {/* Tags & Share Footer */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
          <div className="flex flex-wrap items-center gap-2">
            {post.tags.length > 0 && (
              <>
                <Tag className="text-muted-foreground size-4" />
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-muted text-foreground rounded-full border px-3 py-1 font-mono text-xs"
                  >
                    #{tag}
                  </span>
                ))}
              </>
            )}
          </div>
          <ShareButton title={post.title} />
        </div>
      </div>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="bg-muted/30 border-t py-16">
          <div className="mx-auto w-full max-w-6xl px-6">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              More Articles
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <BlogCard key={item._id} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export default async function BlogDetailPage({ params }: BlogDetailProps) {
  const settings = await getCachedSiteSettings();
  const logo = {
    lightSrc: settings.logoLightUrl,
    darkSrc: settings.logoDarkUrl,
    alt: settings.logoAlt || settings.siteName,
  };

  return (
    <>
      <Navbar logo={logo} />
      <main id="main" className="relative isolate flex-1 overflow-hidden">
        <div className="absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-sky-500/15 blur-3xl" />
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-4xl px-6 py-20">
              <div className="bg-muted h-6 w-32 animate-pulse rounded-full" />
              <div className="bg-muted mt-6 h-12 w-3/4 animate-pulse rounded-2xl" />
              <div className="bg-muted mt-4 h-24 w-full animate-pulse rounded-2xl" />
            </div>
          }
        >
          <BlogDetailContent params={params} />
        </Suspense>
      </main>
      <Footer logo={logo} siteName={settings.siteName} />
    </>
  );
}
