import type { MetadataRoute } from "next";
import { normalizeSiteUrl } from "@/lib/site-settings-defaults";
import { getCachedSiteSettings } from "@/services/settings.service";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getCachedSiteSettings();
  const baseUrl = normalizeSiteUrl(settings.siteUrl);

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/login", "/birthday", "/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
