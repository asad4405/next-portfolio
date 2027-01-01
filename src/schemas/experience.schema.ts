import { z } from "zod";

export const createExperienceSchema = z.object({
  role: z.string().trim().min(1, "Role is required").max(120),
  company: z.string().trim().min(1, "Company is required").max(120),
  location: z.string().trim().max(120).optional(),
  period: z.string().trim().min(1, "Period is required").max(80),
  status: z.string().trim().max(80).optional(),
  current: z.boolean().default(false),
  description: z.string().trim().min(1, "Description is required").max(1000),
  responsibilities: z.array(z.string().trim().min(1).max(300)).default([]),
  technologies: z.array(z.string().trim().min(1).max(60)).default([]),
  order: z.number().int().min(0).default(0),
});

export const updateExperienceSchema = createExperienceSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type CreateExperienceInput = z.infer<typeof createExperienceSchema>;
export type UpdateExperienceInput = z.infer<typeof updateExperienceSchema>;
