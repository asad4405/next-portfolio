import { z } from "zod";

export const createEducationSchema = z.object({
  degree: z.string().trim().min(1, "Degree is required").max(120),
  field: z.string().trim().max(120).optional(),
  institution: z.string().trim().min(1, "Institution is required").max(160),
  location: z.string().trim().min(1, "Location is required").max(120),
  period: z.string().trim().min(1, "Period is required").max(80),
  status: z.string().trim().max(80).optional(),
  description: z.string().trim().max(600).optional(),
  order: z.number().int().min(0).default(0),
});

export const updateEducationSchema = createEducationSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type CreateEducationInput = z.infer<typeof createEducationSchema>;
export type UpdateEducationInput = z.infer<typeof updateEducationSchema>;
