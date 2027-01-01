"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Briefcase,
  Cake,
  ExternalLink,
  FolderKanban,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  UserCircle,
  X,
} from "lucide-react";
import { cn } from "cn";
import { authClient } from "@/lib/auth-client";
import { BrandLogo, type BrandLogoProps } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "SEO & Branding", href: "/dashboard/seo", icon: Globe },
  { label: "Profile", href: "/dashboard/profile", icon: UserCircle },
  { label: "Tech Stack", href: "/dashboard/stacks", icon: Layers },
  { label: "Projects", href: "/dashboard/projects", icon: FolderKanban },
  { label: "Experiences", href: "/dashboard/experiences", icon: Briefcase },
  { label: "Education", href: "/dashboard/education", icon: GraduationCap },
  { label: "Trainings", href: "/dashboard/trainings", icon: Award },
  { label: "Blogs", href: "/dashboard/blogs", icon: BookOpen },
  { label: "Birthdays", href: "/dashboard/birthdays", icon: Cake },
  { label: "Messages", href: "/dashboard/messages", icon: Mail },
  { label: "Account", href: "/dashboard/account", icon: ShieldCheck },
];

export function DashboardShell({
  user,
  logo,
  children,
}: {
  user: { name: string; email: string };
  logo?: BrandLogoProps;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b px-5">
        <Link href="/dashboard" className="flex items-center gap-2">
          <BrandLogo
            lightSrc={logo?.lightSrc}
            darkSrc={logo?.darkSrc}
            alt={logo?.alt ?? "Admin"}
            className="h-7"
          />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="text-muted-foreground hover:text-foreground rounded-lg p-1 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="size-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard navigation">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="size-4.5 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t p-4">
        <div className="rounded-xl border p-3">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="text-muted-foreground truncate text-xs">{user.email}</p>
        </div>
        <Button
          variant="outline"
          onClick={handleSignOut}
          disabled={signingOut}
          className="h-9 w-full justify-start rounded-xl"
        >
          <LogOut className="size-4" />
          {signingOut ? "Signing out..." : "Sign Out"}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="bg-muted/20 flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="bg-card sticky top-0 hidden h-screen w-64 shrink-0 border-r lg:block">
        {navContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden
          />
          <aside className="bg-card relative z-10 h-full w-64 border-r shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background/80 sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="hover:bg-muted inline-flex size-9 items-center justify-center rounded-xl border lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
            <h1 className="text-base font-bold tracking-tight sm:text-lg">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:bg-muted inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors sm:text-sm"
            >
              View Site
              <ExternalLink className="size-3.5" />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
