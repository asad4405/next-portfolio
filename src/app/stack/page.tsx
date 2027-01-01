import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Stack from "@/components/Stack";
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
  const title = "Tech Stack & Tools";
  const description = `Explore the languages, frameworks, databases, and developer tools used by ${settings.siteName}.`;
  const ogImage = resolveAbsoluteUrl(baseUrl, settings.ogImageUrl);

  return {
    title,
    description,
    alternates: { canonical: "/stack" },
    openGraph: {
      type: "website",
      url: `${baseUrl}/stack`,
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

export default async function StackPage() {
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
        <div className="absolute top-32 -right-24 -z-10 size-96 rounded-full bg-emerald-500/15 blur-3xl" />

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
              <Layers className="size-3.5" />
              Skills &amp; Tools
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">
              My Tech <span className={gradientText}>Stack</span>
            </h1>
            <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
              The frontend, backend, database, and DevOps tools I rely on to
              design, build, and ship modern web applications.
            </p>
          </div>
        </div>

        <Stack items={homepage.stacks} />

        {homepage.profile.hero.marquee.length > 0 && (
          <div aria-hidden className="relative overflow-hidden border-b py-6">
            <div className="flex w-max animate-marquee gap-3 motion-reduce:animate-none">
              {[...homepage.profile.hero.marquee, ...homepage.profile.hero.marquee].map(
                (t, i) => (
                  <span
                    key={`${t}-${i}`}
                    className="bg-card text-muted-foreground rounded-full border px-5 py-2 font-mono text-sm whitespace-nowrap"
                  >
                    {t}
                  </span>
                )
              )}
            </div>
            <div className="from-background pointer-events-none absolute inset-y-0 left-0 w-24 bg-linear-to-r to-transparent" />
            <div className="from-background pointer-events-none absolute inset-y-0 right-0 w-24 bg-linear-to-l to-transparent" />
          </div>
        )}
      </main>
      <Footer
        logo={logo}
        siteName={homepage.profile.footer.copyrightName || settings.siteName}
        tagline={homepage.profile.footer.tagline}
      />
    </>
  );
}
