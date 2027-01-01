export const ASSET_SLOTS = [
  "logo-light",
  "logo-dark",
  "favicon-svg",
  "favicon-ico",
  "apple-icon",
  "og-image",
] as const;

export type AssetSlot = (typeof ASSET_SLOTS)[number];

export interface SiteSettingsData {
  // Site identity (controls Google Search "Site Name" instead of "Vercel")
  siteName: string;
  siteShortName: string;
  siteAlternateNames: string[];
  siteUrl: string;
  applicationName: string;
  locale: string;
  language: string;

  // SEO Meta
  titleDefault: string;
  titleTemplate: string;
  description: string;
  keywords: string[];
  authorName: string;
  creator: string;
  publisher: string;
  category: string;
  twitterHandle: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  homeBlogLimit: number;
  homeProjectLimit: number;

  // Verification & theme colors
  googleSiteVerification: string;
  bingSiteVerification: string;
  themeColorLight: string;
  themeColorDark: string;
  manifestBgColor: string;
  manifestThemeColor: string;

  // Branding & Icons
  logoLightUrl: string;
  logoDarkUrl: string;
  logoAlt: string;
  faviconSvgUrl: string;
  faviconIcoUrl: string;
  appleIconUrl: string;
  ogImageUrl: string;
  ogImageAlt: string;

  // Structured data (JSON-LD Person + WebSite)
  person: {
    name: string;
    givenName: string;
    familyName: string;
    additionalName: string;
    alternateNames: string[];
    jobTitle: string;
    email: string;
    company: string;
    nationality: string;
    locality: string;
    countryCode: string;
    alumniName: string;
    knowsAbout: string[];
    sameAs: string[];
  };
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  siteName: "Md. Asaduzzaman Rifat",
  siteShortName: "Asaduzzaman Rifat",
  siteAlternateNames: ["Asaduzzaman Rifat", "Asad Rifat", "asad4405"],
  siteUrl: "https://asaduzzamanrifat.vercel.app",
  applicationName: "Md. Asaduzzaman Rifat",
  locale: "en_US",
  language: "en",

  titleDefault:
    "Md. Asaduzzaman Rifat | Junior Software Developer | PHP & Laravel Developer",
  titleTemplate: "%s | Md. Asaduzzaman Rifat",
  description:
    "Official portfolio of Md. Asaduzzaman Rifat (asad4405) - Junior Software Developer at Danpite Tech Company and PHP & Laravel Developer from Bangladesh. Exploring projects, experience, tech stack, and software development.",
  keywords: [
    "Md. Asaduzzaman Rifat",
    "Md Asaduzzaman Rifat",
    "Asaduzzaman Rifat",
    "Asad Rifat",
    "asad4405",
    "Junior Software Developer",
    "Junior Software Developer Bangladesh",
    "Danpite Tech Company",
    "PHP developer",
    "Laravel developer",
    "PHP Laravel developer",
    "Backend developer Bangladesh",
    "Full-stack web developer",
    "REST API developer",
    "MySQL database developer",
    "MERN stack developer",
    "React developer",
    "Next.js developer",
    "TypeScript developer",
    "Tailwind CSS developer",
    "Asaduzzaman Rifat portfolio",
    "web developer portfolio Bangladesh",
  ],
  authorName: "Md. Asaduzzaman Rifat",
  creator: "Md. Asaduzzaman Rifat",
  publisher: "Md. Asaduzzaman Rifat",
  category: "technology",
  twitterHandle: "@asad4405",
  robotsIndex: true,
  robotsFollow: true,
  homeBlogLimit: 3,
  homeProjectLimit: 3,

  googleSiteVerification: "",
  bingSiteVerification: "",
  themeColorLight: "#ffffff",
  themeColorDark: "#090d16",
  manifestBgColor: "#0a0a0a",
  manifestThemeColor: "#0284c7",

  logoLightUrl: "/logo-light.svg",
  logoDarkUrl: "/logo-dark.svg",
  logoAlt: "Md. Asaduzzaman Rifat",
  faviconSvgUrl: "/favicon.svg",
  faviconIcoUrl: "/favicon.ico",
  appleIconUrl: "/favicon.svg",
  ogImageUrl: "/og-image.png",
  ogImageAlt: "Md. Asaduzzaman Rifat - Portfolio",

  person: {
    name: "Md. Asaduzzaman Rifat",
    givenName: "Md. Asaduzzaman",
    familyName: "Rifat",
    additionalName: "Asad",
    alternateNames: [
      "Asaduzzaman Rifat",
      "Md. Asaduzzaman",
      "Md Asaduzzaman",
      "Asad Rifat",
      "asad4405",
      "123mdasaduzzaman",
    ],
    jobTitle: "Junior Software Developer",
    email: "123mdasaduzzaman@gmail.com",
    company: "Danpite Tech Company",
    nationality: "Bangladesh",
    locality: "Jamalpur",
    countryCode: "BD",
    alumniName: "National University",
    knowsAbout: [
      "PHP",
      "Laravel",
      "MySQL",
      "REST APIs",
      "JavaScript",
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Git",
      "GitHub",
      "Full-Stack Web Development",
    ],
    sameAs: [
      "https://github.com/asad4405",
      "https://www.linkedin.com/in/md-asaduzzaman-rifat",
      "https://www.facebook.com/123mdasaduzzaman",
      "https://www.instagram.com/asad.rifat.4405/",
      "https://asaduzzamanrifat.vercel.app/",
    ],
  },
};

export const SLOT_TO_SETTINGS_FIELD: Record<AssetSlot, keyof SiteSettingsData> = {
  "logo-light": "logoLightUrl",
  "logo-dark": "logoDarkUrl",
  "favicon-svg": "faviconSvgUrl",
  "favicon-ico": "faviconIcoUrl",
  "apple-icon": "appleIconUrl",
  "og-image": "ogImageUrl",
};

export const SLOT_DEFAULT_URL: Record<AssetSlot, string> = {
  "logo-light": DEFAULT_SITE_SETTINGS.logoLightUrl,
  "logo-dark": DEFAULT_SITE_SETTINGS.logoDarkUrl,
  "favicon-svg": DEFAULT_SITE_SETTINGS.faviconSvgUrl,
  "favicon-ico": DEFAULT_SITE_SETTINGS.faviconIcoUrl,
  "apple-icon": DEFAULT_SITE_SETTINGS.appleIconUrl,
  "og-image": DEFAULT_SITE_SETTINGS.ogImageUrl,
};

export function normalizeSiteUrl(url: string): string {
  const cleaned = url.trim().replace(/\/+$/, "");
  if (!cleaned) return DEFAULT_SITE_SETTINGS.siteUrl;
  return cleaned;
}

export function resolveAbsoluteUrl(siteUrl: string, pathOrUrl: string): string {
  const value = pathOrUrl.trim();
  if (!value) return normalizeSiteUrl(siteUrl);
  if (/^https?:\/\//i.test(value)) return value;
  const base = normalizeSiteUrl(siteUrl);
  return `${base}${value.startsWith("/") ? value : `/${value}`}`;
}
