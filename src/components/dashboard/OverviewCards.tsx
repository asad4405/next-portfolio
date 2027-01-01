"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Cake,
  Database,
  FolderKanban,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  UserCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface Stats {
  stacks: number;
  projects: number;
  experiences: number;
  education: number;
  trainings: number;
  blogs: number;
  birthdays: number;
  unreadMessages: number;
  dbStatus: string;
  dbName: string;
}

export function OverviewCards() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [
          healthRes,
          stacksRes,
          projRes,
          expRes,
          eduRes,
          trainRes,
          blogRes,
          bdayRes,
          msgRes,
        ] = await Promise.all([
          fetch("/api/health", { cache: "no-store" }),
          fetch("/api/stacks", { cache: "no-store" }),
          fetch("/api/projects?all=true", { cache: "no-store" }),
          fetch("/api/experiences", { cache: "no-store" }),
          fetch("/api/education", { cache: "no-store" }),
          fetch("/api/trainings", { cache: "no-store" }),
          fetch("/api/blogs?all=true", { cache: "no-store" }),
          fetch("/api/birthdays", { cache: "no-store" }),
          fetch("/api/contact?unread=true", { cache: "no-store" }),
        ]);

        const [health, stacks, projects, exp, edu, train, blogs, bdays, msg] =
          await Promise.all([
            healthRes.json(),
            stacksRes.json(),
            projRes.json(),
            expRes.json(),
            eduRes.json(),
            trainRes.json(),
            blogRes.json(),
            bdayRes.json(),
            msgRes.json(),
          ]);

        setStats({
          stacks: Array.isArray(stacks.data) ? stacks.data.length : 0,
          projects: Array.isArray(projects.data) ? projects.data.length : 0,
          experiences: Array.isArray(exp.data) ? exp.data.length : 0,
          education: Array.isArray(edu.data) ? edu.data.length : 0,
          trainings: Array.isArray(train.data) ? train.data.length : 0,
          blogs: Array.isArray(blogs.data) ? blogs.data.length : 0,
          birthdays: Array.isArray(bdays.data) ? bdays.data.length : 0,
          unreadMessages: Array.isArray(msg.data) ? msg.data.length : 0,
          dbStatus: health.data?.database?.status ?? "unknown",
          dbName: health.data?.database?.name ?? "next-portfolio",
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard stats"
        );
      }
    }
    void load();
  }, []);

  const tiles = [
    {
      label: "Tech Stacks",
      value: stats?.stacks ?? "—",
      href: "/dashboard/stacks",
      icon: Layers,
      tint: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      label: "Projects",
      value: stats?.projects ?? "—",
      href: "/dashboard/projects",
      icon: FolderKanban,
      tint: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    },
    {
      label: "Experiences",
      value: stats?.experiences ?? "—",
      href: "/dashboard/experiences",
      icon: Briefcase,
      tint: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "Education",
      value: stats?.education ?? "—",
      href: "/dashboard/education",
      icon: GraduationCap,
      tint: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Trainings",
      value: stats?.trainings ?? "—",
      href: "/dashboard/trainings",
      icon: Award,
      tint: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      label: "Blog Posts",
      value: stats?.blogs ?? "—",
      href: "/dashboard/blogs",
      icon: BookOpen,
      tint: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      label: "Birthdays (Private)",
      value: stats?.birthdays ?? "—",
      href: "/dashboard/birthdays",
      icon: Cake,
      tint: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
    },
    {
      label: "Unread Messages",
      value: stats?.unreadMessages ?? "—",
      href: "/dashboard/messages",
      icon: Mail,
      tint: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
          <p className="text-muted-foreground text-sm">
            Manage every section of your portfolio from one dashboard.
          </p>
        </div>
        <div className="bg-card inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium">
          <Database className="size-3.5 text-emerald-500" />
          <span>{stats?.dbName ?? "MongoDB"}</span>
          <Badge
            className={
              stats?.dbStatus === "connected"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
            }
          >
            {stats?.dbStatus ?? "checking"}
          </Badge>
        </div>
      </div>

      {error && (
        <p className="text-destructive text-sm font-medium">{error}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map(({ label, value, href, icon: Icon, tint }) => (
          <Link key={href} href={href} className="group">
            <Card className="h-full rounded-2xl border p-5 ring-0 transition-all hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className={`grid size-11 place-items-center rounded-xl ${tint}`}>
                  <Icon className="size-5" />
                </div>
                <ArrowRight className="text-muted-foreground size-4 transition-transform group-hover:translate-x-1 group-hover:text-sky-500" />
              </div>
              <div className="mt-4">
                <p className="text-3xl font-extrabold tracking-tight">{value}</p>
                <p className="text-muted-foreground mt-0.5 text-sm font-medium">
                  {label}
                </p>
              </div>
            </Card>
          </Link>
        ))}

        <Link href="/dashboard/seo" className="group">
          <Card className="h-full rounded-2xl border p-5 ring-0 transition-all hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="grid size-11 place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <Globe className="size-5" />
              </div>
              <ArrowRight className="text-muted-foreground size-4 transition-transform group-hover:translate-x-1 group-hover:text-sky-500" />
            </div>
            <div className="mt-4">
              <p className="text-xl font-bold tracking-tight">SEO &amp; Branding</p>
              <p className="text-muted-foreground mt-1 text-sm">
                Site name, meta tags, favicon, logos, OG image &amp; schema
              </p>
            </div>
          </Card>
        </Link>

        <Link href="/dashboard/profile" className="group">
          <Card className="h-full rounded-2xl border p-5 ring-0 transition-all hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="grid size-11 place-items-center rounded-xl bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400">
                <UserCircle className="size-5" />
              </div>
              <ArrowRight className="text-muted-foreground size-4 transition-transform group-hover:translate-x-1 group-hover:text-sky-500" />
            </div>
            <div className="mt-4">
              <p className="text-xl font-bold tracking-tight">Profile Content</p>
              <p className="text-muted-foreground mt-1 text-sm">
                Hero, CodeCard, About, Connect, Socials &amp; Footer
              </p>
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
