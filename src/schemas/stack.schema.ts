import { z } from "zod";

export const createStackSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(80),
  icon: z.string().trim().min(1).max(60).default("Code2"),
  glow: z.string().trim().max(120).optional(),
  tint: z.string().trim().max(120).optional(),
  items: z.array(z.string().trim().min(1).max(60)).default([]),
  order: z.number().int().min(0).default(0),
});

export const updateStackSchema = createStackSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type CreateStackInput = z.infer<typeof createStackSchema>;
export type UpdateStackInput = z.infer<typeof updateStackSchema>;
