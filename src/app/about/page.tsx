import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  FolderKanban,
  Layers,
  User,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import About from "@/components/About";
import { CodeCard } from "@/components/CodeCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  const title = "About Me";
  const description = `Learn more about ${settings.siteName} — background, career goals, skills, and journey as a software developer.`;
  const ogImage = resolveAbsoluteUrl(baseUrl, settings.ogImageUrl);

  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      type: "profile",
      url: `${baseUrl}/about`,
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

export default async function AboutPage() {
  const [settings, homepage, projects] = await Promise.all([
    getCachedSiteSettings(),
    getCachedHomepageData(),
    getCachedPublishedProjects(),
  ]);

  const logo = {
    lightSrc: settings.logoLightUrl,
    darkSrc: settings.logoDarkUrl,
    alt: settings.logoAlt || settings.siteName,
  };

  const quickStats = [
    {
      label: "Tech Categories",
      value: homepage.stacks.length,
      href: "/stack",
      icon: Layers,
      tint: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      label: "Projects Built",
      value: projects.length,
      href: "/projects",
      icon: FolderKanban,
      tint: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "Experience Roles",
      value: homepage.experiences.length,
      href: "/experience",
      icon: Briefcase,
      tint: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <>
      <Navbar logo={logo} />
      <main id="main" className="relative isolate flex-1 overflow-hidden">
        <div className="absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="absolute top-40 -right-24 -z-10 size-96 rounded-full bg-fuchsia-500/15 blur-3xl" />

        <section className="mx-auto w-full max-w-6xl px-6 pt-16 pb-4 sm:pt-24">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-5">
              <span className="bg-card/70 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wider text-sky-600 uppercase backdrop-blur-md dark:text-sky-400">
                <User className="size-3.5" />
                About Me
              </span>
              <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-6xl">
                Hi, I&apos;m{" "}
                <span className={gradientText}>{homepage.profile.hero.name}</span>
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {homepage.profile.hero.bio}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  size="lg"
                  className="h-11 rounded-full bg-linear-to-r from-sky-500 to-indigo-600 px-6 font-semibold text-white"
                  render={<Link href="/connect" />}
                >
                  Let&apos;s Connect
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-11 rounded-full px-6 font-semibold"
                  render={<Link href="/projects" />}
                >
                  View Projects
                </Button>
              </div>
            </div>

            <CodeCard data={homepage.profile.codeCard} />
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {quickStats.map(({ label, value, href, icon: Icon, tint }) => (
              <Link key={href} href={href} className="group">
                <Card className="h-full flex-row items-center justify-between rounded-2xl border p-5 ring-0 transition-all hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-md">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`grid size-11 place-items-center rounded-xl ${tint}`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold tracking-tight">
                        {value}
                      </p>
                      <p className="text-muted-foreground text-xs font-medium">
                        {label}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="text-muted-foreground size-4 transition-transform group-hover:translate-x-1 group-hover:text-sky-500" />
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <About profile={homepage.profile} />
      </main>
      <Footer
        logo={logo}
        siteName={homepage.profile.footer.copyrightName || settings.siteName}
        tagline={homepage.profile.footer.tagline}
      />
    </>
  );
}
