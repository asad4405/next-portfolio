import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FolderKanban } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ProjectListClient } from "@/components/projects/ProjectListClient";
import { gradientText } from "@/data/portfolio";
import {
  normalizeSiteUrl,
  resolveAbsoluteUrl,
} from "@/lib/site-settings-defaults";
import { getCachedHomepageData } from "@/services/homepage.service";
import { getCachedPublishedProjects } from "@/services/project.service";
import { getCachedSiteSettings } from "@/services/settings.service";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const title = "Projects & Case Studies";
  const description = `Explore web applications, backend APIs, and full-stack software projects built by ${settings.siteName}.`;
  const ogImage = resolveAbsoluteUrl(baseUrl, settings.ogImageUrl);

  return {
    title,
    description,
    alternates: {
      canonical: "/projects",
    },
    openGraph: {
      type: "website",
      url: `${baseUrl}/projects`,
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

export default async function ProjectsPage() {
  const [settings, homepage, projects] = await Promise.all([
    getCachedSiteSettings(),
    getCachedHomepageData(),
    getCachedPublishedProjects(),
  ]);

  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const logo = {
    lightSrc: settings.logoLightUrl,
    darkSrc: settings.logoDarkUrl,
    alt: settings.logoAlt || settings.siteName,
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${baseUrl}/projects#collection`,
    name: `${settings.siteName} - Projects`,
    description: `Web development projects and software case studies by ${settings.siteName}.`,
    url: `${baseUrl}/projects`,
    inLanguage: settings.language,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${baseUrl}/projects/${project.slug}`,
        name: project.title,
      })),
    },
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
        <div className="absolute top-32 -right-24 -z-10 size-96 rounded-full bg-fuchsia-500/15 blur-3xl" />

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
              <FolderKanban className="size-3.5" />
              Selected Work
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">
              Projects &amp; <span className={gradientText}>Builds</span>
            </h1>
            <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
              A showcase of full-stack web apps, RESTful APIs, backend systems,
              and modern UI experiments I&apos;ve built.
            </p>
          </div>

          <div className="mt-12">
            <ProjectListClient projects={projects} />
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
