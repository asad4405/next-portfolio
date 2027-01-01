import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const BlogSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    excerpt: { type: String, required: true, trim: true, maxlength: 500 },
    content: { type: String, required: true },
    coverImage: { type: String, default: "", trim: true },
    category: { type: String, default: "Development", trim: true, index: true },
    tags: { type: [String], default: [], index: true },
    author: {
      type: String,
      default: "Md. Asaduzzaman Rifat",
      trim: true,
    },
    readTime: { type: String, default: "3 min read", trim: true },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false, index: true },
    showOnHome: { type: Boolean, default: true, index: true },
    publishedAt: { type: Date, default: null },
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

export type BlogDocument = InferSchemaType<typeof BlogSchema>;

export const Blog: Model<BlogDocument> =
  mongoose.models.Blog || mongoose.model<BlogDocument>("Blog", BlogSchema);
