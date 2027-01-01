import { z } from "zod";

const urlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || val.startsWith("/") || /^https?:\/\/.+/i.test(val),
    "Must be a relative path (starting with /) or an http(s) URL"
  );

const externalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/i.test(val),
    "Must be a valid http(s) URL"
  );

export const projectSeoSchema = z.object({
  metaTitle: z.string().trim().max(180).optional(),
  metaDescription: z.string().trim().max(500).optional(),
  metaKeywords: z.array(z.string().trim().min(1).max(80)).optional(),
  ogImage: urlOrPathSchema.optional(),
  canonicalUrl: urlOrPathSchema.optional(),
  noIndex: z.boolean().optional(),
});

export const createProjectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Project title must be at least 2 characters")
    .max(160),
  slug: z.string().trim().max(180).optional(),
  summary: z
    .string()
    .trim()
    .min(10, "Summary must be at least 10 characters")
    .max(400),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters"),
  coverImage: urlOrPathSchema.optional(),
  gallery: z
    .array(
      z
        .string()
        .trim()
        .refine(
          (val) => val.startsWith("/") || /^https?:\/\/.+/i.test(val),
          "Gallery image must be a valid URL or path"
        )
    )
    .default([]),
  category: z.string().trim().min(1).max(80).default("Full-Stack"),
  status: z
    .enum(["Completed", "In Progress", "Archived"])
    .default("Completed"),
  role: z.string().trim().max(120).optional(),
  duration: z.string().trim().max(80).optional(),
  techStack: z.array(z.string().trim().min(1).max(60)).default([]),
  features: z.array(z.string().trim().min(1).max(240)).default([]),
  liveUrl: externalUrlSchema.optional(),
  repoUrl: externalUrlSchema.optional(),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
  showOnHome: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
  seo: projectSeoSchema.optional(),
});

export const updateProjectSchema = createProjectSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
