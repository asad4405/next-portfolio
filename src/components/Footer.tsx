"use client";

import { useEffect, useState } from "react";
import { Rocket } from "lucide-react";
import { BrandLogo, type BrandLogoProps } from "@/components/BrandLogo";

export function Footer({
  logo,
  siteName = "Md. Asaduzzaman Rifat",
}: {
  logo?: BrandLogoProps;
  siteName?: string;
}) {
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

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
        <p className="flex items-center gap-2 font-medium">
          <Rocket className="size-4 text-sky-500" />
          Keep Learning · Keep Building · Keep Growing
        </p>
      </div>
    </footer>
  );
}

export default Footer;
