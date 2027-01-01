import { z } from "zod";

const urlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      /^https?:\/\/.+/i.test(val),
    "Must be a relative path (starting with /) or an http(s) URL"
  );

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a valid hex color");

export const siteSettingsUpdateSchema = z
  .object({
    siteName: z.string().trim().min(1, "Site name is required").max(120).optional(),
    siteShortName: z.string().trim().min(1).max(80).optional(),
    siteAlternateNames: z.array(z.string().trim().min(1).max(120)).optional(),
    siteUrl: z
      .string()
      .trim()
      .url("Must be a valid URL (e.g. https://example.com)")
      .optional(),
    applicationName: z.string().trim().min(1).max(120).optional(),
    locale: z.string().trim().min(2).max(20).optional(),
    language: z.string().trim().min(2).max(20).optional(),

    titleDefault: z.string().trim().min(1).max(160).optional(),
    titleTemplate: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().min(1).max(500).optional(),
    keywords: z.array(z.string().trim().min(1).max(100)).optional(),
    authorName: z.string().trim().min(1).max(120).optional(),
    creator: z.string().trim().max(120).optional(),
    publisher: z.string().trim().max(120).optional(),
    category: z.string().trim().max(80).optional(),
    twitterHandle: z.string().trim().max(60).optional(),
    robotsIndex: z.boolean().optional(),
    robotsFollow: z.boolean().optional(),
    homeBlogLimit: z.number().int().min(0).max(12).optional(),
    homeProjectLimit: z.number().int().min(0).max(12).optional(),

    googleSiteVerification: z.string().trim().max(200).optional(),
    bingSiteVerification: z.string().trim().max(200).optional(),
    themeColorLight: hexColorSchema.optional(),
    themeColorDark: hexColorSchema.optional(),
    manifestBgColor: hexColorSchema.optional(),
    manifestThemeColor: hexColorSchema.optional(),

    logoLightUrl: urlOrPathSchema.optional(),
    logoDarkUrl: urlOrPathSchema.optional(),
    logoAlt: z.string().trim().max(120).optional(),
    faviconSvgUrl: urlOrPathSchema.optional(),
    faviconIcoUrl: urlOrPathSchema.optional(),
    appleIconUrl: urlOrPathSchema.optional(),
    ogImageUrl: urlOrPathSchema.optional(),
    ogImageAlt: z.string().trim().max(160).optional(),

    person: z
      .object({
        name: z.string().trim().min(1).max(120),
        givenName: z.string().trim().max(80).default(""),
        familyName: z.string().trim().max(80).default(""),
        additionalName: z.string().trim().max(80).default(""),
        alternateNames: z.array(z.string().trim().min(1).max(120)).default([]),
        jobTitle: z.string().trim().max(120).default(""),
        email: z.string().trim().email().or(z.literal("")).default(""),
        company: z.string().trim().max(120).default(""),
        nationality: z.string().trim().max(80).default(""),
        locality: z.string().trim().max(120).default(""),
        countryCode: z.string().trim().max(10).default("BD"),
        alumniName: z.string().trim().max(160).default(""),
        knowsAbout: z.array(z.string().trim().min(1).max(80)).default([]),
        sameAs: z.array(z.string().trim().url()).default([]),
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one setting must be provided",
  });

export type SiteSettingsUpdateInput = z.infer<typeof siteSettingsUpdateSchema>;
