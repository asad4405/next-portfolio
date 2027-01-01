export type SocialPlatform =
  | "linkedin"
  | "github"
  | "facebook"
  | "instagram"
  | "x"
  | "youtube"
  | "website"
  | "other";

export interface AboutCardDTO {
  icon: string;
  title: string;
  value: string;
  color: string;
  colSpan: number;
}

export interface SocialLinkDTO {
  label: string;
  href: string;
  platform: SocialPlatform;
}

export interface ProfileDTO {
  hero: {
    badge: string;
    greeting: string;
    name: string;
    phrases: string[];
    bio: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    marquee: string[];
  };
  codeCard: {
    filename: string;
    name: string;
    from: string;
    stack: string[];
    learning: string[];
    goal: string;
    funFact: string;
    comment: string;
  };
  about: {
    eyebrow: string;
    title: string;
    primaryParagraph: string;
    secondaryParagraph: string;
    cards: AboutCardDTO[];
  };
  connect: {
    headingPrefix: string;
    headingHighlight: string;
    description: string;
    email: string;
    portfolioUrl: string;
    portfolioLabel: string;
    githubUrl: string;
    githubLabel: string;
  };
  socials: SocialLinkDTO[];
  footer: {
    copyrightName: string;
    tagline: string;
  };
}

export interface StackDTO {
  _id: string;
  title: string;
  icon: string;
  glow: string;
  tint: string;
  items: string[];
  order: number;
}

export interface ExperienceDTO {
  _id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  status: string;
  current: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
  order: number;
}

export interface EducationDTO {
  _id: string;
  degree: string;
  field: string;
  institution: string;
  location: string;
  period: string;
  status: string;
  description: string;
  order: number;
}

export interface TrainingDTO {
  _id: string;
  title: string;
  institution: string;
  topic: string;
  skills: string[];
  badgeColor: string;
  order: number;
}

export interface HomepageDataDTO {
  profile: ProfileDTO;
  stacks: StackDTO[];
  experiences: ExperienceDTO[];
  education: EducationDTO[];
  trainings: TrainingDTO[];
}

export const DEFAULT_PROFILE: ProfileDTO = {
  hero: {
    badge: "PHP & Laravel Developer",
    greeting: "Hi, I'm",
    name: "Md. Asaduzzaman Rifat",
    phrases: [
      "Junior Software Developer",
      "PHP & Laravel Developer",
      "Learning MERN, Next.js & TypeScript",
    ],
    bio: "A web developer from Bangladesh. I enjoy building dynamic web applications, developing backend functionality, integrating APIs and solving real-world problems through code.",
    primaryCtaLabel: "Contact me",
    secondaryCtaLabel: "View Experience",
    secondaryCtaHref: "#experience",
    marquee: [
      "PHP",
      "Laravel",
      "MySQL",
      "JavaScript",
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "Node.js",
      "Express",
      "MongoDB",
      "Bootstrap",
      "jQuery",
      "AJAX",
      "daisyUI",
      "Git",
      "GitHub",
      "Postman",
      "Vercel",
      "Linux",
      "VS Code",
    ],
  },
  codeCard: {
    filename: "asaduzzaman.ts",
    name: "Md. Asaduzzaman Rifat",
    from: "Bangladesh",
    stack: ["PHP", "Laravel"],
    learning: ["MERN", "Next.js", "TypeScript"],
    goal: "Full-Stack Web Developer",
    funFact: "Loves travelling",
    comment: "// keep learning, keep building",
  },
  about: {
    eyebrow: "01 / About",
    title: "About Md. Asaduzzaman Rifat, PHP & Laravel Developer",
    primaryParagraph:
      "Hello! I'm Md. Asaduzzaman Rifat, a web developer from Bangladesh, working with PHP and Laravel. I enjoy building dynamic web applications, developing backend functionality, integrating APIs and solving real-world problems through code.",
    secondaryParagraph:
      "I'm currently working as a Junior Software Developer at Danpite Tech Company and expanding my skills with MERN stack, Next.js and TypeScript.",
    cards: [
      {
        icon: "Zap",
        title: "Main Stack",
        value: "PHP & Laravel",
        color: "rose",
        colSpan: 2,
      },
      {
        icon: "Sprout",
        title: "Learning Path",
        value: "MERN Stack, Next.js & TS",
        color: "emerald",
        colSpan: 2,
      },
      {
        icon: "Target",
        title: "Career Goal",
        value: "Becoming a versatile Full-Stack Web Developer",
        color: "indigo",
        colSpan: 2,
      },
      {
        icon: "MessageCircle",
        title: "Ask Me About",
        value: "Laravel, PHP, REST APIs, MySQL & Web Development",
        color: "sky",
        colSpan: 2,
      },
      {
        icon: "Plane",
        title: "Fun Fact",
        value: "I love travelling!",
        color: "amber",
        colSpan: 3,
      },
      {
        icon: "MapPin",
        title: "Based in",
        value: "Bangladesh",
        color: "fuchsia",
        colSpan: 3,
      },
    ],
  },
  connect: {
    headingPrefix: "Let's",
    headingHighlight: "connect",
    description:
      "Professional networking, a question about Laravel or Next.js, or just a hello from a fellow traveller. Send me a message and I'll get back to you soon.",
    email: "123mdasaduzzaman@gmail.com",
    portfolioUrl: "https://asaduzzamanrifat.vercel.app/",
    portfolioLabel: "asaduzzamanrifat.vercel.app",
    githubUrl: "https://github.com/asad4405",
    githubLabel: "github.com/asad4405",
  },
  socials: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/md-asaduzzaman-rifat",
      platform: "linkedin",
    },
    {
      label: "GitHub",
      href: "https://github.com/asad4405",
      platform: "github",
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/123mdasaduzzaman",
      platform: "facebook",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/asad.rifat.4405/",
      platform: "instagram",
    },
  ],
  footer: {
    copyrightName: "Md. Asaduzzaman Rifat",
    tagline: "Keep Learning · Keep Building · Keep Growing",
  },
};

export function extractDisplayLabel(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return url;
  }
}
