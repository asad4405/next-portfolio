import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-settings-defaults";

const SiteSettingsSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "main",
      trim: true,
    },
    siteName: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.siteName,
      trim: true,
    },
    siteShortName: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.siteShortName,
      trim: true,
    },
    siteAlternateNames: {
      type: [String],
      default: DEFAULT_SITE_SETTINGS.siteAlternateNames,
    },
    siteUrl: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.siteUrl,
      trim: true,
    },
    applicationName: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.applicationName,
      trim: true,
    },
    locale: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.locale,
      trim: true,
    },
    language: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.language,
      trim: true,
    },

    titleDefault: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.titleDefault,
      trim: true,
    },
    titleTemplate: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.titleTemplate,
      trim: true,
    },
    description: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.description,
      trim: true,
    },
    keywords: {
      type: [String],
      default: DEFAULT_SITE_SETTINGS.keywords,
    },
    authorName: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.authorName,
      trim: true,
    },
    creator: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.creator,
      trim: true,
    },
    publisher: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.publisher,
      trim: true,
    },
    category: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.category,
      trim: true,
    },
    twitterHandle: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.twitterHandle,
      trim: true,
    },
    robotsIndex: {
      type: Boolean,
      default: DEFAULT_SITE_SETTINGS.robotsIndex,
    },
    robotsFollow: {
      type: Boolean,
      default: DEFAULT_SITE_SETTINGS.robotsFollow,
    },
    homeBlogLimit: {
      type: Number,
      default: DEFAULT_SITE_SETTINGS.homeBlogLimit,
      min: 0,
      max: 12,
    },
    homeProjectLimit: {
      type: Number,
      default: DEFAULT_SITE_SETTINGS.homeProjectLimit,
      min: 0,
      max: 12,
    },

    googleSiteVerification: { type: String, default: "", trim: true },
    bingSiteVerification: { type: String, default: "", trim: true },
    themeColorLight: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.themeColorLight,
      trim: true,
    },
    themeColorDark: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.themeColorDark,
      trim: true,
    },
    manifestBgColor: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.manifestBgColor,
      trim: true,
    },
    manifestThemeColor: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.manifestThemeColor,
      trim: true,
    },

    logoLightUrl: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.logoLightUrl,
      trim: true,
    },
    logoDarkUrl: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.logoDarkUrl,
      trim: true,
    },
    logoAlt: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.logoAlt,
      trim: true,
    },
    faviconSvgUrl: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.faviconSvgUrl,
      trim: true,
    },
    faviconIcoUrl: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.faviconIcoUrl,
      trim: true,
    },
    appleIconUrl: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.appleIconUrl,
      trim: true,
    },
    ogImageUrl: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.ogImageUrl,
      trim: true,
    },
    ogImageAlt: {
      type: String,
      default: DEFAULT_SITE_SETTINGS.ogImageAlt,
      trim: true,
    },

    person: {
      name: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.name,
        trim: true,
      },
      givenName: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.givenName,
        trim: true,
      },
      familyName: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.familyName,
        trim: true,
      },
      additionalName: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.additionalName,
        trim: true,
      },
      alternateNames: {
        type: [String],
        default: DEFAULT_SITE_SETTINGS.person.alternateNames,
      },
      jobTitle: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.jobTitle,
        trim: true,
      },
      email: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.email,
        trim: true,
      },
      company: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.company,
        trim: true,
      },
      nationality: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.nationality,
        trim: true,
      },
      locality: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.locality,
        trim: true,
      },
      countryCode: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.countryCode,
        trim: true,
      },
      alumniName: {
        type: String,
        default: DEFAULT_SITE_SETTINGS.person.alumniName,
        trim: true,
      },
      knowsAbout: {
        type: [String],
        default: DEFAULT_SITE_SETTINGS.person.knowsAbout,
      },
      sameAs: {
        type: [String],
        default: DEFAULT_SITE_SETTINGS.person.sameAs,
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type SiteSettingsDocument = InferSchemaType<typeof SiteSettingsSchema>;

export const SiteSettings: Model<SiteSettingsDocument> =
  mongoose.models.SiteSettings ||
  mongoose.model<SiteSettingsDocument>("SiteSettings", SiteSettingsSchema);
