import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCachedSiteSettings } from "@/services/settings.service";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const settings = await getCachedSiteSettings();

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center p-6">
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      }
    >
      <LoginForm
        logo={{
          lightSrc: settings.logoLightUrl,
          darkSrc: settings.logoDarkUrl,
          alt: settings.logoAlt || settings.siteName,
        }}
      />
    </Suspense>
  );
}
