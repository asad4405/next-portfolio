import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const AboutCardSchema = new Schema(
  {
    icon: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    color: { type: String, default: "sky", trim: true },
    colSpan: { type: Number, default: 2, min: 1, max: 6 },
  },
  { _id: false }
);

const SocialLinkSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    platform: {
      type: String,
      enum: [
        "linkedin",
        "github",
        "facebook",
        "instagram",
        "x",
        "youtube",
        "website",
        "other",
      ],
      default: "other",
    },
  },
  { _id: false }
);

const ProfileSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "main",
      trim: true,
    },
    hero: {
      badge: { type: String, required: true, trim: true },
      greeting: { type: String, default: "Hi, I'm", trim: true },
      name: { type: String, required: true, trim: true },
      phrases: { type: [String], default: [] },
      bio: { type: String, required: true, trim: true },
      primaryCtaLabel: { type: String, default: "Contact me", trim: true },
      secondaryCtaLabel: {
        type: String,
        default: "View Experience",
        trim: true,
      },
      secondaryCtaHref: { type: String, default: "#experience", trim: true },
      marquee: { type: [String], default: [] },
    },
    codeCard: {
      filename: { type: String, default: "asaduzzaman.ts", trim: true },
      name: { type: String, required: true, trim: true },
      from: { type: String, required: true, trim: true },
      stack: { type: [String], default: [] },
      learning: { type: [String], default: [] },
      goal: { type: String, required: true, trim: true },
      funFact: { type: String, default: "", trim: true },
      comment: {
        type: String,
        default: "// keep learning, keep building",
        trim: true,
      },
    },
    about: {
      eyebrow: { type: String, default: "01 / About", trim: true },
      title: { type: String, required: true, trim: true },
      primaryParagraph: { type: String, required: true, trim: true },
      secondaryParagraph: { type: String, default: "", trim: true },
      cards: { type: [AboutCardSchema], default: [] },
    },
    connect: {
      headingPrefix: { type: String, default: "Let's", trim: true },
      headingHighlight: { type: String, default: "connect", trim: true },
      description: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      portfolioUrl: { type: String, default: "", trim: true },
      portfolioLabel: { type: String, default: "", trim: true },
      githubUrl: { type: String, default: "", trim: true },
      githubLabel: { type: String, default: "", trim: true },
    },
    socials: { type: [SocialLinkSchema], default: [] },
    footer: {
      copyrightName: { type: String, required: true, trim: true },
      tagline: {
        type: String,
        default: "Keep Learning · Keep Building · Keep Growing",
        trim: true,
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type ProfileDocument = InferSchemaType<typeof ProfileSchema>;

export const Profile: Model<ProfileDocument> =
  mongoose.models.Profile ||
  mongoose.model<ProfileDocument>("Profile", ProfileSchema);
