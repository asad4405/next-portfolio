import { z } from "zod";

const urlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || val.startsWith("/") || /^https?:\/\/.+/i.test(val),
    "Must be a relative path (starting with /) or an http(s) URL"
  );

export const birthdayPhotoSchema = z.object({
  src: z
    .string()
    .trim()
    .min(1, "Image URL is required")
    .refine(
      (val) => val.startsWith("/") || /^https?:\/\/.+/i.test(val),
      "Photo must be a valid URL or relative path"
    ),
  caption: z.string().trim().max(160).default(""),
});

export const createBirthdaySchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(2, "Recipient name is required")
    .max(120),
  shortName: z.string().trim().min(1).max(60).optional(),
  slug: z.string().trim().max(120).optional(),
  birthDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Birth date must be in YYYY-MM-DD format"),
  age: z.number().int().min(0).max(150).nullable().optional(),
  passcode: z
    .string()
    .trim()
    .regex(/^\d{4,8}$/, "Passcode must be 4 to 8 digits")
    .optional(),
  passcodeHint: z.string().trim().max(200).optional(),
  startTitle: z.string().trim().max(120).optional(),
  wishPrompt: z.string().trim().max(200).optional(),
  noMessages: z.array(z.string().trim().min(1).max(120)).optional(),
  photos: z.array(birthdayPhotoSchema).default([]),
  letterTitle: z.string().trim().max(160).optional(),
  letterParagraphs: z
    .array(z.string().trim().min(1, "Letter paragraph cannot be empty"))
    .min(1, "Add at least one message paragraph"),
  signOff: z.string().trim().max(120).optional(),
  senderName: z.string().trim().max(80).optional(),
  musicEnabled: z.boolean().default(true),
  musicUrl: urlOrPathSchema.optional(),
});

export const updateBirthdaySchema = createBirthdaySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const unlockBirthdaySchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{4,8}$/, "Enter a valid numeric passcode"),
});

export type CreateBirthdayInput = z.infer<typeof createBirthdaySchema>;
export type UpdateBirthdayInput = z.infer<typeof updateBirthdaySchema>;
