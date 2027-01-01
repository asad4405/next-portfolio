"use client";

import { useSyncExternalStore } from "react";
import { Rocket } from "lucide-react";
import { BrandLogo, type BrandLogoProps } from "@/components/BrandLogo";

const noopSubscribe = () => () => {};
const getClientYear = () => String(new Date().getFullYear());
const getServerYear = () => "2027";

export function Footer({
  logo,
  siteName = "Md. Asaduzzaman Rifat",
  tagline = "Keep Learning · Keep Building · Keep Growing",
}: {
  logo?: BrandLogoProps;
  siteName?: string;
  tagline?: string;
}) {
  const currentYear = useSyncExternalStore(
    noopSubscribe,
    getClientYear,
    getServerYear
  );

  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm sm:flex-row">
        <div className="flex items-center gap-3">
          <BrandLogo
            lightSrc={logo?.lightSrc}
            darkSrc={logo?.darkSrc}
            alt={logo?.alt ?? siteName}
            className="h-6"
          />
          <p className="text-muted-foreground">
            © {currentYear} {siteName}. All rights reserved.
          </p>
        </div>
        {tagline && (
          <p className="flex items-center gap-2 font-medium">
            <Rocket className="size-4 text-sky-500" />
            {tagline}
          </p>
        )}
      </div>
    </footer>
  );
}

export default Footer;
