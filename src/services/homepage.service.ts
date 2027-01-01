import { cacheLife, cacheTag } from "next/cache";
import { HOMEPAGE_CACHE_TAG } from "@/lib/homepage-cache";
import {
  DEFAULT_PROFILE,
  extractDisplayLabel,
  type EducationDTO,
  type ExperienceDTO,
  type HomepageDataDTO,
  type ProfileDTO,
  type SocialPlatform,
  type StackDTO,
  type TrainingDTO,
} from "@/lib/homepage-types";
import { connectDB } from "@/lib/mongodb";
import { getProfile } from "./profile.service";
import { listStacks } from "./stack.service";
import { listExperiences } from "./experience.service";
import { listEducation } from "./education.service";
import { listTrainings } from "./training.service";

function normalizeProfile(raw: unknown): ProfileDTO {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_PROFILE;
  }
  const doc = raw as Partial<ProfileDTO>;
  const rawHero = doc.hero ?? DEFAULT_PROFILE.hero;
  const rawCard = doc.codeCard ?? DEFAULT_PROFILE.codeCard;
  const rawAbout = doc.about ?? DEFAULT_PROFILE.about;
  const rawConnect = doc.connect ?? DEFAULT_PROFILE.connect;
  const rawFooter = doc.footer ?? DEFAULT_PROFILE.footer;

  const githubUrl = rawConnect.githubUrl ?? DEFAULT_PROFILE.connect.githubUrl;
  const githubLabel =
    rawConnect.githubLabel && rawConnect.githubLabel.trim()
      ? rawConnect.githubLabel.trim()
      : githubUrl
        ? extractDisplayLabel(githubUrl)
        : "";

  return {
    hero: {
      badge: rawHero.badge || DEFAULT_PROFILE.hero.badge,
      greeting: rawHero.greeting || DEFAULT_PROFILE.hero.greeting,
      name: rawHero.name || DEFAULT_PROFILE.hero.name,
      phrases:
        Array.isArray(rawHero.phrases) && rawHero.phrases.length > 0
          ? rawHero.phrases.map(String)
          : DEFAULT_PROFILE.hero.phrases,
      bio: rawHero.bio || DEFAULT_PROFILE.hero.bio,
      primaryCtaLabel:
        rawHero.primaryCtaLabel || DEFAULT_PROFILE.hero.primaryCtaLabel,
      secondaryCtaLabel:
        rawHero.secondaryCtaLabel || DEFAULT_PROFILE.hero.secondaryCtaLabel,
      secondaryCtaHref:
        rawHero.secondaryCtaHref || DEFAULT_PROFILE.hero.secondaryCtaHref,
      marquee:
        Array.isArray(rawHero.marquee) && rawHero.marquee.length > 0
          ? rawHero.marquee.map(String)
          : DEFAULT_PROFILE.hero.marquee,
    },
    codeCard: {
      filename: rawCard.filename || DEFAULT_PROFILE.codeCard.filename,
      name: rawCard.name || DEFAULT_PROFILE.codeCard.name,
      from: rawCard.from || DEFAULT_PROFILE.codeCard.from,
      stack: Array.isArray(rawCard.stack)
        ? rawCard.stack.map(String)
        : DEFAULT_PROFILE.codeCard.stack,
      learning: Array.isArray(rawCard.learning)
        ? rawCard.learning.map(String)
        : DEFAULT_PROFILE.codeCard.learning,
      goal: rawCard.goal || DEFAULT_PROFILE.codeCard.goal,
      funFact: rawCard.funFact ?? DEFAULT_PROFILE.codeCard.funFact,
      comment: rawCard.comment ?? DEFAULT_PROFILE.codeCard.comment,
    },
    about: {
      eyebrow: rawAbout.eyebrow || DEFAULT_PROFILE.about.eyebrow,
      title: rawAbout.title || DEFAULT_PROFILE.about.title,
      primaryParagraph:
        rawAbout.primaryParagraph || DEFAULT_PROFILE.about.primaryParagraph,
      secondaryParagraph:
        rawAbout.secondaryParagraph ?? DEFAULT_PROFILE.about.secondaryParagraph,
      cards: Array.isArray(rawAbout.cards)
        ? rawAbout.cards.map((c) => ({
            icon: String(c.icon || "Zap"),
            title: String(c.title || ""),
            value: String(c.value || ""),
            color: String(c.color || "sky"),
            colSpan: Number(c.colSpan) || 2,
          }))
        : DEFAULT_PROFILE.about.cards,
    },
    connect: {
      headingPrefix:
        rawConnect.headingPrefix || DEFAULT_PROFILE.connect.headingPrefix,
      headingHighlight:
        rawConnect.headingHighlight || DEFAULT_PROFILE.connect.headingHighlight,
      description:
        rawConnect.description || DEFAULT_PROFILE.connect.description,
      email: rawConnect.email || DEFAULT_PROFILE.connect.email,
      portfolioUrl:
        rawConnect.portfolioUrl ?? DEFAULT_PROFILE.connect.portfolioUrl,
      portfolioLabel:
        rawConnect.portfolioLabel ?? DEFAULT_PROFILE.connect.portfolioLabel,
      githubUrl,
      githubLabel,
    },
    socials: Array.isArray(doc.socials)
      ? doc.socials.map((s) => ({
          label: String(s.label || ""),
          href: String(s.href || ""),
          platform: (s.platform || "other") as SocialPlatform,
        }))
      : DEFAULT_PROFILE.socials,
    footer: {
      copyrightName:
        rawFooter.copyrightName || DEFAULT_PROFILE.footer.copyrightName,
      tagline: rawFooter.tagline || DEFAULT_PROFILE.footer.tagline,
    },
  };
}

function serializeStacks(docs: unknown[]): StackDTO[] {
  return docs.map((d) => {
    const item = d as Record<string, unknown>;
    return {
      _id: String(item._id),
      title: String(item.title ?? ""),
      icon: String(item.icon ?? "Code2"),
      glow: String(item.glow ?? "from-sky-500/20 to-transparent"),
      tint: String(item.tint ?? "text-sky-500"),
      items: Array.isArray(item.items) ? item.items.map(String) : [],
      order: Number(item.order ?? 0),
    };
  });
}

function serializeExperiences(docs: unknown[]): ExperienceDTO[] {
  return docs.map((d) => {
    const item = d as Record<string, unknown>;
    return {
      _id: String(item._id),
      role: String(item.role ?? ""),
      company: String(item.company ?? ""),
      location: String(item.location ?? ""),
      period: String(item.period ?? ""),
      status: String(item.status ?? ""),
      current: Boolean(item.current),
      description: String(item.description ?? ""),
      responsibilities: Array.isArray(item.responsibilities)
        ? item.responsibilities.map(String)
        : [],
      technologies: Array.isArray(item.technologies)
        ? item.technologies.map(String)
        : [],
      order: Number(item.order ?? 0),
    };
  });
}

function serializeEducation(docs: unknown[]): EducationDTO[] {
  return docs.map((d) => {
    const item = d as Record<string, unknown>;
    return {
      _id: String(item._id),
      degree: String(item.degree ?? ""),
      field: String(item.field ?? ""),
      institution: String(item.institution ?? ""),
      location: String(item.location ?? ""),
      period: String(item.period ?? ""),
      status: String(item.status ?? ""),
      description: String(item.description ?? ""),
      order: Number(item.order ?? 0),
    };
  });
}

function serializeTrainings(docs: unknown[]): TrainingDTO[] {
  return docs.map((d) => {
    const item = d as Record<string, unknown>;
    return {
      _id: String(item._id),
      title: String(item.title ?? ""),
      institution: String(item.institution ?? ""),
      topic: String(item.topic ?? ""),
      skills: Array.isArray(item.skills) ? item.skills.map(String) : [],
      badgeColor: String(
        item.badgeColor ??
          "from-sky-500/10 to-indigo-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20"
      ),
      order: Number(item.order ?? 0),
    };
  });
}

export async function getHomepageData() {
  await connectDB();

  const [profile, stacks, experiences, education, trainings] =
    await Promise.all([
      getProfile(),
      listStacks(),
      listExperiences(),
      listEducation(),
      listTrainings(),
    ]);

  return {
    profile,
    stacks,
    experiences,
    education,
    trainings,
  };
}

export async function getCachedHomepageData(): Promise<HomepageDataDTO> {
  "use cache";
  cacheLife("minutes");
  cacheTag(HOMEPAGE_CACHE_TAG);

  try {
    const raw = await getHomepageData();
    return {
      profile: normalizeProfile(raw.profile),
      stacks: serializeStacks(raw.stacks),
      experiences: serializeExperiences(raw.experiences),
      education: serializeEducation(raw.education),
      trainings: serializeTrainings(raw.trainings),
    };
  } catch (error) {
    console.warn("[Homepage] Falling back to defaults:", error);
    return {
      profile: DEFAULT_PROFILE,
      stacks: [],
      experiences: [],
      education: [],
      trainings: [],
    };
  }
}
