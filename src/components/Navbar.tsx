"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "cn";
import { BrandLogo, type BrandLogoProps } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { navLinks } from "@/data/portfolio";

function NavLinkList({
  variant,
  pathname,
  onNavigate,
}: {
  variant: "desktop" | "mobile";
  pathname: string | null;
  onNavigate?: () => void;
}) {
  function isActive(href: string) {
    if (!pathname) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  if (variant === "mobile") {
    return (
      <ul className="flex flex-col gap-1.5">
        {navLinks.map((l) => {
          const active = isActive(l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={onNavigate}
                className={cn(
                  "hover:bg-accent block rounded-xl px-4 py-2.5 text-base font-medium transition-colors",
                  active
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                    : "text-foreground hover:text-sky-600 dark:text-white dark:hover:text-sky-400"
                )}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="hidden items-center gap-0.5 md:flex">
      {navLinks.map((l) => {
        const active = isActive(l.href);
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              className={cn(
                "hover:bg-accent rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                  : "text-foreground hover:text-sky-600 dark:text-white dark:hover:text-sky-400"
              )}
            >
              {l.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveNavLinks({
  variant,
  onNavigate,
}: {
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <NavLinkList
      variant={variant}
      pathname={pathname}
      onNavigate={onNavigate}
    />
  );
}

export function Navbar({ logo }: { logo?: BrandLogoProps }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-background/70 sticky top-0 z-50 border-b backdrop-blur-xl">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6"
      >
        <Link
          href="/"
          className="flex items-center gap-2 transition-opacity hover:opacity-90"
        >
          <BrandLogo
            lightSrc={logo?.lightSrc}
            darkSrc={logo?.darkSrc}
            alt={logo?.alt ?? "ASAD"}
            className="h-8"
          />
        </Link>

        <div className="flex items-center gap-1 md:gap-2">
          {/* Desktop Nav */}
          <Suspense fallback={<NavLinkList variant="desktop" pathname={null} />}>
            <ActiveNavLinks variant="desktop" />
          </Suspense>

          <ThemeToggle />

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="bg-background/60 hover:bg-accent text-foreground inline-flex size-10 items-center justify-center rounded-full border backdrop-blur-md transition-colors md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <div className="bg-background/95 border-b px-6 py-4 backdrop-blur-2xl md:hidden">
          <Suspense
            fallback={
              <NavLinkList
                variant="mobile"
                pathname={null}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            }
          >
            <ActiveNavLinks
              variant="mobile"
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </Suspense>
        </div>
      )}
    </header>
  );
}

export default Navbar;
