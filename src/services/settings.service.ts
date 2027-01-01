import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import {
  DEFAULT_SITE_SETTINGS,
  normalizeSiteUrl,
  type SiteSettingsData,
} from "@/lib/site-settings-defaults";
import { SiteSettings } from "@/models";
import type { SiteSettingsUpdateInput } from "@/schemas/settings.schema";

const SETTINGS_KEY = "main";
export const SITE_SETTINGS_CACHE_TAG = "site-settings";

function mergeWithDefaults(
  raw: Record<string, unknown> | null | undefined
): SiteSettingsData {
  if (!raw) {
    return DEFAULT_SITE_SETTINGS;
  }

  const rawPerson =
    raw.person && typeof raw.person === "object"
      ? (raw.person as Partial<SiteSettingsData["person"]>)
      : {};

  return {
    siteName:
      typeof raw.siteName === "string" && raw.siteName.trim()
        ? raw.siteName
        : DEFAULT_SITE_SETTINGS.siteName,
    siteShortName:
      typeof raw.siteShortName === "string" && raw.siteShortName.trim()
        ? raw.siteShortName
        : DEFAULT_SITE_SETTINGS.siteShortName,
    siteAlternateNames: Array.isArray(raw.siteAlternateNames)
      ? raw.siteAlternateNames
      : DEFAULT_SITE_SETTINGS.siteAlternateNames,
    siteUrl: normalizeSiteUrl(
      typeof raw.siteUrl === "string" && raw.siteUrl.trim()
        ? raw.siteUrl
        : DEFAULT_SITE_SETTINGS.siteUrl
    ),
    applicationName:
      typeof raw.applicationName === "string" && raw.applicationName.trim()
        ? raw.applicationName
        : DEFAULT_SITE_SETTINGS.applicationName,
    locale:
      typeof raw.locale === "string" && raw.locale.trim()
        ? raw.locale
        : DEFAULT_SITE_SETTINGS.locale,
    language:
      typeof raw.language === "string" && raw.language.trim()
        ? raw.language
        : DEFAULT_SITE_SETTINGS.language,

    titleDefault:
      typeof raw.titleDefault === "string" && raw.titleDefault.trim()
        ? raw.titleDefault
        : DEFAULT_SITE_SETTINGS.titleDefault,
    titleTemplate:
      typeof raw.titleTemplate === "string" && raw.titleTemplate.trim()
        ? raw.titleTemplate
        : DEFAULT_SITE_SETTINGS.titleTemplate,
    description:
      typeof raw.description === "string" && raw.description.trim()
        ? raw.description
        : DEFAULT_SITE_SETTINGS.description,
    keywords: Array.isArray(raw.keywords)
      ? raw.keywords
      : DEFAULT_SITE_SETTINGS.keywords,
    authorName:
      typeof raw.authorName === "string" && raw.authorName.trim()
        ? raw.authorName
        : DEFAULT_SITE_SETTINGS.authorName,
    creator:
      typeof raw.creator === "string"
        ? raw.creator
        : DEFAULT_SITE_SETTINGS.creator,
    publisher:
      typeof raw.publisher === "string"
        ? raw.publisher
        : DEFAULT_SITE_SETTINGS.publisher,
    category:
      typeof raw.category === "string"
        ? raw.category
        : DEFAULT_SITE_SETTINGS.category,
    twitterHandle:
      typeof raw.twitterHandle === "string"
        ? raw.twitterHandle
        : DEFAULT_SITE_SETTINGS.twitterHandle,
    robotsIndex:
      typeof raw.robotsIndex === "boolean"
        ? raw.robotsIndex
        : DEFAULT_SITE_SETTINGS.robotsIndex,
    robotsFollow:
      typeof raw.robotsFollow === "boolean"
        ? raw.robotsFollow
        : DEFAULT_SITE_SETTINGS.robotsFollow,
    homeBlogLimit:
      typeof raw.homeBlogLimit === "number" &&
      Number.isFinite(raw.homeBlogLimit)
        ? Math.max(0, Math.min(12, Math.floor(raw.homeBlogLimit)))
        : DEFAULT_SITE_SETTINGS.homeBlogLimit,
    homeProjectLimit:
      typeof raw.homeProjectLimit === "number" &&
      Number.isFinite(raw.homeProjectLimit)
        ? Math.max(0, Math.min(12, Math.floor(raw.homeProjectLimit)))
        : DEFAULT_SITE_SETTINGS.homeProjectLimit,

    googleSiteVerification:
      typeof raw.googleSiteVerification === "string"
        ? raw.googleSiteVerification
        : "",
    bingSiteVerification:
      typeof raw.bingSiteVerification === "string"
        ? raw.bingSiteVerification
        : "",
    themeColorLight:
      typeof raw.themeColorLight === "string" && raw.themeColorLight.trim()
        ? raw.themeColorLight
        : DEFAULT_SITE_SETTINGS.themeColorLight,
    themeColorDark:
      typeof raw.themeColorDark === "string" && raw.themeColorDark.trim()
        ? raw.themeColorDark
        : DEFAULT_SITE_SETTINGS.themeColorDark,
    manifestBgColor:
      typeof raw.manifestBgColor === "string" && raw.manifestBgColor.trim()
        ? raw.manifestBgColor
        : DEFAULT_SITE_SETTINGS.manifestBgColor,
    manifestThemeColor:
      typeof raw.manifestThemeColor === "string" && raw.manifestThemeColor.trim()
        ? raw.manifestThemeColor
        : DEFAULT_SITE_SETTINGS.manifestThemeColor,

    logoLightUrl:
      typeof raw.logoLightUrl === "string" && raw.logoLightUrl.trim()
        ? raw.logoLightUrl
        : DEFAULT_SITE_SETTINGS.logoLightUrl,
    logoDarkUrl:
      typeof raw.logoDarkUrl === "string" && raw.logoDarkUrl.trim()
        ? raw.logoDarkUrl
        : DEFAULT_SITE_SETTINGS.logoDarkUrl,
    logoAlt:
      typeof raw.logoAlt === "string" && raw.logoAlt.trim()
        ? raw.logoAlt
        : DEFAULT_SITE_SETTINGS.logoAlt,
    faviconSvgUrl:
      typeof raw.faviconSvgUrl === "string" && raw.faviconSvgUrl.trim()
        ? raw.faviconSvgUrl
        : DEFAULT_SITE_SETTINGS.faviconSvgUrl,
    faviconIcoUrl:
      typeof raw.faviconIcoUrl === "string" && raw.faviconIcoUrl.trim()
        ? raw.faviconIcoUrl
        : DEFAULT_SITE_SETTINGS.faviconIcoUrl,
    appleIconUrl:
      typeof raw.appleIconUrl === "string" && raw.appleIconUrl.trim()
        ? raw.appleIconUrl
        : DEFAULT_SITE_SETTINGS.appleIconUrl,
    ogImageUrl:
      typeof raw.ogImageUrl === "string" && raw.ogImageUrl.trim()
        ? raw.ogImageUrl
        : DEFAULT_SITE_SETTINGS.ogImageUrl,
    ogImageAlt:
      typeof raw.ogImageAlt === "string" && raw.ogImageAlt.trim()
        ? raw.ogImageAlt
        : DEFAULT_SITE_SETTINGS.ogImageAlt,

    person: {
      name: rawPerson.name || DEFAULT_SITE_SETTINGS.person.name,
      givenName:
        rawPerson.givenName ?? DEFAULT_SITE_SETTINGS.person.givenName,
      familyName:
        rawPerson.familyName ?? DEFAULT_SITE_SETTINGS.person.familyName,
      additionalName:
        rawPerson.additionalName ?? DEFAULT_SITE_SETTINGS.person.additionalName,
      alternateNames: Array.isArray(rawPerson.alternateNames)
        ? rawPerson.alternateNames
        : DEFAULT_SITE_SETTINGS.person.alternateNames,
      jobTitle: rawPerson.jobTitle ?? DEFAULT_SITE_SETTINGS.person.jobTitle,
      email: rawPerson.email ?? DEFAULT_SITE_SETTINGS.person.email,
      company: rawPerson.company ?? DEFAULT_SITE_SETTINGS.person.company,
      nationality:
        rawPerson.nationality ?? DEFAULT_SITE_SETTINGS.person.nationality,
      locality: rawPerson.locality ?? DEFAULT_SITE_SETTINGS.person.locality,
      countryCode:
        rawPerson.countryCode ?? DEFAULT_SITE_SETTINGS.person.countryCode,
      alumniName:
        rawPerson.alumniName ?? DEFAULT_SITE_SETTINGS.person.alumniName,
      knowsAbout: Array.isArray(rawPerson.knowsAbout)
        ? rawPerson.knowsAbout
        : DEFAULT_SITE_SETTINGS.person.knowsAbout,
      sameAs: Array.isArray(rawPerson.sameAs)
        ? rawPerson.sameAs
        : DEFAULT_SITE_SETTINGS.person.sameAs,
    },
  };
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
  await connectDB();
  const doc = await SiteSettings.findOne({ key: SETTINGS_KEY }).lean();
  return mergeWithDefaults(doc as unknown as Record<string, unknown> | null);
}

export async function getCachedSiteSettings(): Promise<SiteSettingsData> {
  "use cache";
  cacheLife("hours");
  cacheTag(SITE_SETTINGS_CACHE_TAG);

  try {
    return await getSiteSettings();
  } catch (error) {
    console.warn("[SiteSettings] Falling back to defaults:", error);
    return DEFAULT_SITE_SETTINGS;
  }
}

export function invalidateSiteSettingsCache() {
  revalidateTag(SITE_SETTINGS_CACHE_TAG, "max");
  revalidatePath("/", "layout");
  revalidatePath("/manifest.webmanifest");
  revalidatePath("/robots.txt");
  revalidatePath("/sitemap.xml");
}

export async function upsertSiteSettings(
  data: SiteSettingsUpdateInput
): Promise<SiteSettingsData> {
  await connectDB();
  const payload = { ...data };
  if (payload.siteUrl) {
    payload.siteUrl = normalizeSiteUrl(payload.siteUrl);
  }

  const updated = await SiteSettings.findOneAndUpdate(
    { key: SETTINGS_KEY },
    { $set: { ...payload, key: SETTINGS_KEY } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();

  invalidateSiteSettingsCache();
  return mergeWithDefaults(
    updated as unknown as Record<string, unknown> | null
  );
}
