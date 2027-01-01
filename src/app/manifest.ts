import type { MetadataRoute } from "next";
import { getCachedSiteSettings } from "@/services/settings.service";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getCachedSiteSettings();

  return {
    name: settings.siteName,
    short_name: settings.siteShortName || settings.siteName,
    description: settings.description,
    start_url: "/",
    display: "standalone",
    background_color: settings.manifestBgColor,
    theme_color: settings.manifestThemeColor,
    icons: [
      {
        src: settings.faviconSvgUrl,
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: settings.faviconIcoUrl,
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
