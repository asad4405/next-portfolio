import { cn } from "cn";

export interface BrandLogoProps {
  lightSrc?: string;
  darkSrc?: string;
  alt?: string;
  className?: string;
}

export function BrandLogo({
  lightSrc = "/logo-light.svg",
  darkSrc = "/logo-dark.svg",
  alt = "Portfolio logo",
  className,
}: BrandLogoProps) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={lightSrc}
        alt={alt}
        className={cn("h-8 w-auto object-contain dark:hidden", className)}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={darkSrc}
        alt={alt}
        className={cn("hidden h-8 w-auto object-contain dark:block", className)}
      />
    </>
  );
}
