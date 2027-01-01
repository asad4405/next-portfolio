import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Briefcase } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Experience from "@/components/Experience";
import { gradientText } from "@/data/portfolio";
import {
  normalizeSiteUrl,
  resolveAbsoluteUrl,
} from "@/lib/site-settings-defaults";
import { getCachedHomepageData } from "@/services/homepage.service";
import { getCachedSiteSettings } from "@/services/settings.service";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const title = "Work Experience";
  const description = `Professional software development roles, internships, and industry experience of ${settings.siteName}.`;
  const ogImage = resolveAbsoluteUrl(baseUrl, settings.ogImageUrl);

  return {
    title,
    description,
    alternates: { canonical: "/experience" },
    openGraph: {
      type: "website",
      url: `${baseUrl}/experience`,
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

export default async function ExperiencePage() {
  const [settings, homepage] = await Promise.all([
    getCachedSiteSettings(),
    getCachedHomepageData(),
  ]);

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
        <div className="absolute top-32 -right-24 -z-10 size-96 rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="mx-auto w-full max-w-6xl px-6 pt-16 pb-10 sm:pt-24">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>

          <div className="mt-6 max-w-2xl">
            <span className="bg-card/70 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wider text-sky-600 uppercase backdrop-blur-md dark:text-sky-400">
              <Briefcase className="size-3.5" />
              Career Journey
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">
              Work <span className={gradientText}>Experience</span>
            </h1>
            <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
              Companies I&apos;ve worked with, real-world software systems
              I&apos;ve contributed to, and the skills sharpened along the way.
            </p>
          </div>
        </div>

        <Experience items={homepage.experiences} />
      </main>
      <Footer
        logo={logo}
        siteName={homepage.profile.footer.copyrightName || settings.siteName}
        tagline={homepage.profile.footer.tagline}
      />
    </>
  );
}
