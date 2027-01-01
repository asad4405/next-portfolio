import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    summary: { type: String, required: true, trim: true, maxlength: 400 },
    description: { type: String, required: true },
    coverImage: { type: String, default: "", trim: true },
    gallery: { type: [String], default: [] },
    category: { type: String, default: "Full-Stack", trim: true, index: true },
    status: {
      type: String,
      enum: ["Completed", "In Progress", "Archived"],
      default: "Completed",
    },
    role: { type: String, default: "", trim: true, maxlength: 120 },
    duration: { type: String, default: "", trim: true, maxlength: 80 },
    techStack: { type: [String], default: [], index: true },
    features: { type: [String], default: [] },
    liveUrl: { type: String, default: "", trim: true },
    repoUrl: { type: String, default: "", trim: true },
    published: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false, index: true },
    showOnHome: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0, index: true },
    seo: {
      metaTitle: { type: String, default: "", trim: true, maxlength: 180 },
      metaDescription: { type: String, default: "", trim: true, maxlength: 500 },
      metaKeywords: { type: [String], default: [] },
      ogImage: { type: String, default: "", trim: true },
      canonicalUrl: { type: String, default: "", trim: true },
      noIndex: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type ProjectDocument = InferSchemaType<typeof ProjectSchema>;

export const Project: Model<ProjectDocument> =
  mongoose.models.Project ||
  mongoose.model<ProjectDocument>("Project", ProjectSchema);
