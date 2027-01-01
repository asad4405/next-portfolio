import { z } from "zod";

export const createTrainingSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  institution: z.string().trim().min(1, "Institution is required").max(160),
  topic: z.string().trim().min(1, "Topic is required").max(200),
  skills: z.array(z.string().trim().min(1).max(60)).default([]),
  badgeColor: z.string().trim().max(240).optional(),
  order: z.number().int().min(0).default(0),
});

export const updateTrainingSchema = createTrainingSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type CreateTrainingInput = z.infer<typeof createTrainingSchema>;
export type UpdateTrainingInput = z.infer<typeof updateTrainingSchema>;
