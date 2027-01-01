import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Layers,
  Tag,
  UserCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { GitHubIcon } from "@/components/Icons";
import { BlogContent } from "@/components/blog/BlogContent";
import { ShareButton } from "@/components/blog/ShareButton";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  normalizeSiteUrl,
  resolveAbsoluteUrl,
} from "@/lib/site-settings-defaults";
import { getCachedHomepageData } from "@/services/homepage.service";
import {
  getCachedProjectBySlug,
  getCachedPublishedProjects,
} from "@/services/project.service";
import { getCachedSiteSettings } from "@/services/settings.service";

interface ProjectDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([
    getCachedProjectBySlug(slug),
    getCachedSiteSettings(),
  ]);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }

  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const metaTitle = project.seo.metaTitle || project.title;
  const metaDescription = project.seo.metaDescription || project.summary;
  const ogSource =
    project.seo.ogImage || project.coverImage || settings.ogImageUrl;
  const ogImage = resolveAbsoluteUrl(baseUrl, ogSource);
  const canonical = project.seo.canonicalUrl || `/projects/${project.slug}`;
  const keywords =
    project.seo.metaKeywords.length > 0
      ? project.seo.metaKeywords
      : project.techStack;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords,
    alternates: { canonical },
    robots: project.seo.noIndex
      ? { index: false, follow: true }
      : { index: settings.robotsIndex, follow: settings.robotsFollow },
    openGraph: {
      type: "website",
      url: `${baseUrl}/projects/${project.slug}`,
      siteName: settings.siteName,
      title: metaTitle,
      description: metaDescription,
      locale: settings.locale,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: project.title,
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

async function ProjectDetailContent({ params }: ProjectDetailProps) {
  const { slug } = await params;
  const [project, settings, allProjects] = await Promise.all([
    getCachedProjectBySlug(slug),
    getCachedSiteSettings(),
    getCachedPublishedProjects(),
  ]);

  if (!project) {
    notFound();
  }

  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const projectUrl = `${baseUrl}/projects/${project.slug}`;
  const imageUrl = resolveAbsoluteUrl(
    baseUrl,
    project.seo.ogImage || project.coverImage || settings.ogImageUrl
  );

  const otherProjects = allProjects
    .filter((p) => p.slug !== project.slug)
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": `${projectUrl}#project`,
        name: project.title,
        description: project.seo.metaDescription || project.summary,
        image: imageUrl,
        applicationCategory: project.category,
        url: project.liveUrl || projectUrl,
        author: {
          "@type": "Person",
          name: settings.person.name,
          url: `${baseUrl}/`,
        },
        keywords: project.techStack.join(", "),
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
            name: "Projects",
            item: `${baseUrl}/projects`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: projectUrl,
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

      <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:py-20">
        {/* Back & Share */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/projects"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="size-4" />
            All projects
          </Link>
          <ShareButton title={project.title} />
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main Column */}
          <div className="min-w-0 space-y-8">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400"
                >
                  {project.category}
                </Badge>
                <Badge variant="outline">{project.status}</Badge>
                {project.featured && (
                  <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    Featured
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
                {project.title}
              </h1>

              <p className="text-muted-foreground text-lg leading-relaxed sm:text-xl">
                {project.summary}
              </p>

              {(project.liveUrl || project.repoUrl) && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {project.liveUrl && (
                    <Button
                      size="lg"
                      className="h-11 rounded-full bg-linear-to-r from-sky-500 to-indigo-600 px-6 font-semibold text-white"
                      render={
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      <ExternalLink className="size-4" />
                      Live Preview
                    </Button>
                  )}
                  {project.repoUrl && (
                    <Button
                      variant="outline"
                      size="lg"
                      className="h-11 rounded-full px-6 font-semibold"
                      render={
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      <GitHubIcon className="size-4" />
                      Source Code
                    </Button>
                  )}
                </div>
              )}
            </header>

            {project.coverImage && (
              <div className="overflow-hidden rounded-3xl border shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.coverImage}
                  alt={project.title}
                  className="max-h-120 w-full object-cover"
                />
              </div>
            )}

            {/* Key Features */}
            {project.features.length > 0 && (
              <Card className="rounded-3xl border p-6 ring-0">
                <h2 className="text-foreground text-xl font-bold tracking-tight">
                  Key Features
                </h2>
                <ul className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {project.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="text-foreground/90 flex items-start gap-2.5 text-sm leading-relaxed"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Detailed Markdown Description */}
            <div className="border-t pt-6">
              <BlogContent content={project.description} />
            </div>

            {/* Screenshots Gallery */}
            {project.gallery.length > 0 && (
              <div className="border-t pt-8">
                <ProjectGallery
                  images={project.gallery}
                  title={project.title}
                />
              </div>
            )}
          </div>

          {/* Sticky Right Sidebar */}
          <aside className="space-y-6 self-start lg:sticky lg:top-24">
            <Card className="gap-4 rounded-3xl border p-5 ring-0">
              <h2 className="text-base font-extrabold tracking-tight">
                Project Info
              </h2>
              <Separator />
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground flex items-center gap-1.5">
                    <Layers className="size-3.5" />
                    Category
                  </dt>
                  <dd className="font-semibold">{project.category}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground flex items-center gap-1.5">
                    <Tag className="size-3.5" />
                    Status
                  </dt>
                  <dd>
                    <Badge variant="outline">{project.status}</Badge>
                  </dd>
                </div>
                {project.role && (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground flex items-center gap-1.5">
                      <UserCheck className="size-3.5" />
                      Role
                    </dt>
                    <dd className="text-right font-semibold">{project.role}</dd>
                  </div>
                )}
                {project.duration && (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground flex items-center gap-1.5">
                      <Calendar className="size-3.5" />
                      Timeline
                    </dt>
                    <dd className="text-right font-semibold">
                      {project.duration}
                    </dd>
                  </div>
                )}
              </dl>

              {project.techStack.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2.5">
                    <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                      Tech Stack
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="bg-muted rounded-lg border px-2.5 py-1 font-mono text-xs font-medium"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </Card>

            {otherProjects.length > 0 && (
              <Card className="gap-3 rounded-3xl border p-5 ring-0">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold tracking-tight">
                    More Projects
                  </h2>
                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400"
                  >
                    View all
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
                <Separator />
                <ul className="divide-y">
                  {otherProjects.map((item) => (
                    <li key={item._id} className="py-3 first:pt-1 last:pb-0">
                      <Link
                        href={`/projects/${item.slug}`}
                        className="group flex items-start gap-3"
                      >
                        <div className="bg-muted size-12 shrink-0 overflow-hidden rounded-xl border">
                          {item.coverImage ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.coverImage}
                              alt={item.title}
                              className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center bg-linear-to-br from-sky-500/15 to-indigo-500/15 font-mono text-[10px] font-bold text-sky-600 uppercase dark:text-sky-400">
                              {item.category.slice(0, 3)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-semibold transition-colors group-hover:text-sky-600 dark:group-hover:text-sky-400">
                            {item.title}
                          </p>
                          <p className="text-muted-foreground mt-0.5 text-xs">
                            {item.category}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailProps) {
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
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-6xl px-6 py-20">
              <div className="bg-muted h-6 w-32 animate-pulse rounded-full" />
              <div className="bg-muted mt-6 h-12 w-2/3 animate-pulse rounded-2xl" />
              <div className="bg-muted mt-4 h-24 w-full animate-pulse rounded-2xl" />
            </div>
          }
        >
          <ProjectDetailContent params={params} />
        </Suspense>
      </main>
      <Footer
        logo={logo}
        siteName={homepage.profile.footer.copyrightName || settings.siteName}
        tagline={homepage.profile.footer.tagline}
      />
    </>
  );
}
