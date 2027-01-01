import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import mongoose from "mongoose";
import {
  Profile,
  Stack,
  Experience,
  Education,
  Training,
  SiteSettings,
} from "../models";
import { DEFAULT_SITE_SETTINGS } from "../lib/site-settings-defaults";

function loadEnvFiles() {
  for (const file of [".env.local", ".env"]) {
    const envPath = resolve(process.cwd(), file);
    if (!existsSync(envPath)) continue;

    const content = readFileSync(envPath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const rawValue = trimmed.slice(eqIndex + 1).trim();
      const value = rawValue.replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

const seedProfile = {
  key: "main",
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
      "Professional networking, a question about Laravel, or just a hello from a fellow traveller. My inbox is open.",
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
      platform: "linkedin" as const,
    },
    {
      label: "GitHub",
      href: "https://github.com/asad4405",
      platform: "github" as const,
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/123mdasaduzzaman",
      platform: "facebook" as const,
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/asad.rifat.4405/",
      platform: "instagram" as const,
    },
  ],
  footer: {
    copyrightName: "Md. Asaduzzaman Rifat",
    tagline: "Keep Learning · Keep Building · Keep Growing",
  },
};

const seedStacks = [
  {
    title: "Frontend",
    icon: "Code2",
    glow: "from-sky-500/20 to-transparent",
    tint: "text-sky-500",
    items: [
      "JavaScript",
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Bootstrap",
      "jQuery",
      "HTML",
      "CSS",
      "AJAX",
      "daisyUI",
      "shadcn/ui",
    ],
    order: 1,
  },
  {
    title: "Backend",
    icon: "Server",
    glow: "from-rose-500/20 to-transparent",
    tint: "text-rose-500",
    items: ["PHP", "Laravel", "Node.js", "Express"],
    order: 2,
  },
  {
    title: "Database",
    icon: "Database",
    glow: "from-emerald-500/20 to-transparent",
    tint: "text-emerald-500",
    items: ["MySQL", "MongoDB"],
    order: 3,
  },
  {
    title: "Tools",
    icon: "Wrench",
    glow: "from-amber-500/20 to-transparent",
    tint: "text-amber-500",
    items: ["VS Code", "Git", "GitHub", "Postman", "Vercel", "Linux"],
    order: 4,
  },
];

const seedExperiences = [
  {
    role: "Junior Software Developer",
    company: "Danpite Tech Company",
    location: "Bangladesh",
    period: "Present",
    status: "Currently Working",
    current: true,
    description:
      "Developing and maintaining web applications, building robust backend RESTful APIs with PHP & Laravel, optimizing MySQL database queries, and creating responsive, user-friendly frontend interfaces.",
    responsibilities: [
      "Building and maintaining production-ready web applications using PHP, Laravel, and JavaScript.",
      "Developing scalable REST APIs, managing database schemas, and optimizing MySQL queries.",
      "Collaborating with team members to deliver features, perform code reviews, and resolve bugs.",
      "Integrating third-party services and APIs into active software products.",
    ],
    technologies: [
      "PHP",
      "Laravel",
      "MySQL",
      "JavaScript",
      "REST API",
      "Tailwind CSS",
      "Git & GitHub",
    ],
    order: 1,
  },
  {
    role: "Software Developer Intern",
    company: "Danpite Tech Company",
    location: "Bangladesh",
    period: "Internship Period",
    status: "Completed",
    current: false,
    description:
      "Completed software engineering internship, gaining hands-on industry experience in full-stack web development, teamwork workflows, version control, and production codebases.",
    responsibilities: [
      "Assisted senior engineers with frontend component development and backend API endpoints.",
      "Conducted debugging, responsive testing, and troubleshooting across web modules.",
      "Applied industry-standard Git workflow, code structure, and agile development practices.",
    ],
    technologies: [
      "PHP",
      "Laravel",
      "JavaScript",
      "Bootstrap",
      "Tailwind CSS",
      "Git",
    ],
    order: 2,
  },
];

const seedEducation = [
  {
    degree: "B.Sc (Honours)",
    field: "Science",
    institution: "National University",
    location: "Bangladesh",
    period: "2022 – Running",
    status: "4th Year (Running)",
    description:
      "Pursuing Bachelor of Science degree in the 4th year under National University.",
    order: 1,
  },
  {
    degree: "Higher Secondary Certificate (HSC)",
    field: "Science",
    institution: "Nandina Sheikh Anower Hossain College",
    location: "Jamalpur, Bangladesh",
    period: "2019 – 2021",
    status: "Completed",
    description:
      "Completed Higher Secondary Certificate examination in Science group.",
    order: 2,
  },
  {
    degree: "Secondary School Certificate (SSC)",
    field: "Science",
    institution: "Nandina Ideal School & College",
    location: "Jamalpur, Bangladesh",
    period: "Passing Year: 2019",
    status: "Completed",
    description:
      "Completed Secondary School Certificate examination in Science group.",
    order: 3,
  },
];

const seedTrainings = [
  {
    title: "PHP & Laravel Web Development",
    institution: "Creative IT Institute",
    topic: "Professional Backend & Full-Stack Development",
    badgeColor:
      "from-rose-500/10 to-orange-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    skills: [
      "PHP",
      "Laravel Framework",
      "OOP",
      "MySQL",
      "MVC Pattern",
      "RESTful APIs",
      "Authentication",
      "Payment Gateway",
      "Role & Permissions",
    ],
    order: 1,
  },
  {
    title: "Complete Web Development (MERN)",
    institution: "Programming Hero",
    topic: "Full-Stack JavaScript & Modern Web Technologies",
    badgeColor:
      "from-sky-500/10 to-indigo-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    skills: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "MongoDB",
      "shadcn/ui",
      "Hero UI",
      "BetterAuth",
      "Role Based Access",
      "Payment Gateway",
      "REST APIs",
    ],
    order: 2,
  },
];

async function seed() {
  loadEnvFiles();

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || "next-portfolio";

  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add it to .env or .env.local first.");
  }

  console.log(`Connecting to MongoDB (${dbName})...`);
  await mongoose.connect(uri, { dbName });

  await Profile.findOneAndUpdate(
    { key: "main" },
    { $set: seedProfile },
    { upsert: true, new: true, runValidators: true }
  );
  console.log("Seeded profile.");

  for (const stack of seedStacks) {
    await Stack.findOneAndUpdate(
      { title: stack.title },
      { $set: stack },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log(`Seeded ${seedStacks.length} stacks.`);

  await Experience.deleteMany({});
  await Experience.insertMany(seedExperiences);
  console.log(`Seeded ${seedExperiences.length} experiences.`);

  await Education.deleteMany({});
  await Education.insertMany(seedEducation);
  console.log(`Seeded ${seedEducation.length} education records.`);

  await Training.deleteMany({});
  await Training.insertMany(seedTrainings);
  console.log(`Seeded ${seedTrainings.length} trainings.`);

  await SiteSettings.findOneAndUpdate(
    { key: "main" },
    { $set: { key: "main", ...DEFAULT_SITE_SETTINGS } },
    { upsert: true, new: true, runValidators: true }
  );
  console.log("Seeded SEO & branding site settings.");

  console.log("Done!");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
