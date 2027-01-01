import { z } from "zod";

const aboutCardSchema = z.object({
  icon: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(200),
  color: z.string().trim().min(1).max(40).optional(),
  colSpan: z.number().int().min(1).max(6).optional(),
});

const socialLinkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: z.string().trim().url("Must be a valid URL"),
  platform: z
    .enum([
      "linkedin",
      "github",
      "facebook",
      "instagram",
      "x",
      "youtube",
      "website",
      "other",
    ])
    .optional(),
});

export const profileUpdateSchema = z
  .object({
    hero: z
      .object({
        badge: z.string().trim().min(1).max(100),
        greeting: z.string().trim().min(1).max(80).optional(),
        name: z.string().trim().min(1).max(120),
        phrases: z.array(z.string().trim().min(1).max(120)),
        bio: z.string().trim().min(1).max(600),
        primaryCtaLabel: z.string().trim().min(1).max(60).optional(),
        secondaryCtaLabel: z.string().trim().min(1).max(60).optional(),
        secondaryCtaHref: z.string().trim().min(1).max(200).optional(),
        marquee: z.array(z.string().trim().min(1).max(60)),
      })
      .optional(),
    codeCard: z
      .object({
        filename: z.string().trim().min(1).max(80).optional(),
        name: z.string().trim().min(1).max(120),
        from: z.string().trim().min(1).max(120),
        stack: z.array(z.string().trim().min(1).max(60)),
        learning: z.array(z.string().trim().min(1).max(60)),
        goal: z.string().trim().min(1).max(160),
        funFact: z.string().trim().max(160).optional(),
        comment: z.string().trim().max(160).optional(),
      })
      .optional(),
    about: z
      .object({
        eyebrow: z.string().trim().min(1).max(80).optional(),
        title: z.string().trim().min(1).max(200),
        primaryParagraph: z.string().trim().min(1).max(1000),
        secondaryParagraph: z.string().trim().max(1000).optional(),
        cards: z.array(aboutCardSchema),
      })
      .optional(),
    connect: z
      .object({
        headingPrefix: z.string().trim().min(1).max(60).optional(),
        headingHighlight: z.string().trim().min(1).max(60).optional(),
        description: z.string().trim().min(1).max(600),
        email: z.string().trim().email("Invalid email address"),
        portfolioUrl: z.string().trim().url().or(z.literal("")).optional(),
        portfolioLabel: z.string().trim().max(120).optional(),
        githubUrl: z.string().trim().url().or(z.literal("")).optional(),
        githubLabel: z.string().trim().max(120).optional(),
      })
      .optional(),
    socials: z.array(socialLinkSchema).optional(),
    footer: z
      .object({
        copyrightName: z.string().trim().min(1).max(120),
        tagline: z.string().trim().max(160).optional(),
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one section must be provided",
  });

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
