import type { MetadataRoute } from "next";
import { normalizeSiteUrl } from "@/lib/site-settings-defaults";
import { getCachedPublishedBlogs } from "@/services/blog.service";
import { getCachedPublishedProjects } from "@/services/project.service";
import { getCachedSiteSettings } from "@/services/settings.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, projects, posts] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPublishedProjects(),
    getCachedPublishedBlogs(),
  ]);
  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const lastModified = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/#about`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/#stack`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/#projects`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/#experience`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/#education`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/#connect`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const projectEntries: MetadataRoute.Sitemap = projects
    .filter((project) => !project.seo.noIndex)
    .map((project) => ({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified: project.updatedAt
        ? new Date(project.updatedAt)
        : lastModified,
      changeFrequency: "monthly",
      priority: project.featured ? 0.9 : 0.8,
    }));

  const blogEntries: MetadataRoute.Sitemap = posts
    .filter((post) => !post.seo.noIndex)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt
        ? new Date(post.updatedAt)
        : post.publishedAt
          ? new Date(post.publishedAt)
          : lastModified,
      changeFrequency: "weekly",
      priority: post.featured ? 0.85 : 0.75,
    }));

  return [...staticEntries, ...projectEntries, ...blogEntries];
}
