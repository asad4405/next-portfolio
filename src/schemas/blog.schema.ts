import { z } from "zod";

const urlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || val.startsWith("/") || /^https?:\/\/.+/i.test(val),
    "Must be a relative path (starting with /) or an http(s) URL"
  );

export const blogSeoSchema = z.object({
  metaTitle: z.string().trim().max(180).optional(),
  metaDescription: z.string().trim().max(500).optional(),
  metaKeywords: z.array(z.string().trim().min(1).max(80)).optional(),
  ogImage: urlOrPathSchema.optional(),
  canonicalUrl: urlOrPathSchema.optional(),
  noIndex: z.boolean().optional(),
});

export const createBlogSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(180),
  slug: z.string().trim().max(200).optional(),
  excerpt: z
    .string()
    .trim()
    .min(10, "Excerpt must be at least 10 characters")
    .max(500),
  content: z
    .string()
    .trim()
    .min(20, "Content must be at least 20 characters"),
  coverImage: urlOrPathSchema.optional(),
  category: z.string().trim().min(1).max(80).default("Development"),
  tags: z.array(z.string().trim().min(1).max(50)).default([]),
  author: z.string().trim().min(1).max(120).default("Md. Asaduzzaman Rifat"),
  readTime: z.string().trim().max(40).optional(),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  showOnHome: z.boolean().default(true),
  seo: blogSeoSchema.optional(),
});

export const updateBlogSchema = createBlogSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type CreateBlogInput = z.infer<typeof createBlogSchema>;
export type UpdateBlogInput = z.infer<typeof updateBlogSchema>;
