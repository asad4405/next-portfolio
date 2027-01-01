import type { MetadataRoute } from "next";
import { normalizeSiteUrl } from "@/lib/site-settings-defaults";
import { getCachedSiteSettings } from "@/services/settings.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getCachedSiteSettings();
  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const lastModified = new Date();

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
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
}
