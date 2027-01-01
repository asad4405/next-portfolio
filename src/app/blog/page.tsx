import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BlogListClient } from "@/components/blog/BlogListClient";
import { gradientText } from "@/data/portfolio";
import {
  normalizeSiteUrl,
  resolveAbsoluteUrl,
} from "@/lib/site-settings-defaults";
import { getCachedPublishedBlogs } from "@/services/blog.service";
import { getCachedHomepageData } from "@/services/homepage.service";
import { getCachedSiteSettings } from "@/services/settings.service";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const title = "Blog & Journal";
  const description = `Personal updates, thoughts, travel stories, and practical tech notes on web development by ${settings.siteName}.`;
  const ogImage = resolveAbsoluteUrl(baseUrl, settings.ogImageUrl);

  return {
    title,
    description,
    alternates: {
      canonical: "/blog",
    },
    openGraph: {
      type: "website",
      url: `${baseUrl}/blog`,
      siteName: settings.siteName,
      title: `${title} | ${settings.siteName}`,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${settings.siteName}`,
      description,
      images: [ogImage],
      creator: settings.twitterHandle || undefined,
    },
  };
}

export default async function BlogPage() {
  const [settings, homepage, posts] = await Promise.all([
    getCachedSiteSettings(),
    getCachedHomepageData(),
    getCachedPublishedBlogs(),
  ]);

  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const logo = {
    lightSrc: settings.logoLightUrl,
    darkSrc: settings.logoDarkUrl,
    alt: settings.logoAlt || settings.siteName,
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${baseUrl}/blog#blog`,
    name: `${settings.siteName} - Blog`,
    description: `Stories, daily updates, and developer notes by ${settings.siteName}.`,
    url: `${baseUrl}/blog`,
    inLanguage: settings.language,
    publisher: { "@id": `${baseUrl}/#person` },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      url: `${baseUrl}/blog/${post.slug}`,
      datePublished: post.publishedAt || post.createdAt || undefined,
      dateModified: post.updatedAt || post.publishedAt || undefined,
      author: {
        "@type": "Person",
        name: post.author || settings.person.name,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar logo={logo} />
      <main id="main" className="relative isolate flex-1 overflow-hidden">
        <div className="absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="absolute top-32 -right-24 -z-10 size-96 rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-24">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>

          <div className="mt-6 max-w-2xl">
            <span className="bg-card/70 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wider text-sky-600 uppercase backdrop-blur-md dark:text-sky-400">
              <BookOpen className="size-3.5" />
              Blog &amp; Journal
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">
              Stories, Updates &amp; <span className={gradientText}>Notes</span>
            </h1>
            <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
              A mix of daily life updates, travel moments, personal thoughts,
              and lessons learned from coding and building web apps.
            </p>
          </div>

          <div className="mt-12">
            <BlogListClient posts={posts} />
          </div>
        </div>
      </main>
      <Footer
        logo={logo}
        siteName={homepage.profile.footer.copyrightName || settings.siteName}
        tagline={homepage.profile.footer.tagline}
      />
    </>
  );
}
