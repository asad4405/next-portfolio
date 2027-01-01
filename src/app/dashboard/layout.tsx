import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth-guard";
import { getCachedSiteSettings } from "@/services/settings.service";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

async function AuthenticatedDashboard({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    redirect("/login");
  }

  const role = (session.user as { role?: string | null }).role;
  if (role !== "admin") {
    redirect("/login?error=forbidden");
  }

  const settings = await getCachedSiteSettings();

  return (
    <DashboardShell
      user={{
        name: session.user.name,
        email: session.user.email,
      }}
      logo={{
        lightSrc: settings.logoLightUrl,
        darkSrc: settings.logoDarkUrl,
        alt: settings.logoAlt || settings.siteName,
      }}
    >
      {children}
    </DashboardShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center p-6">
          <p className="text-muted-foreground text-sm">Loading dashboard...</p>
        </div>
      }
    >
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}
