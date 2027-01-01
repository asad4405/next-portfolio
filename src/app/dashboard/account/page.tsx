import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth-guard";
import { AccountManager } from "@/components/dashboard/AccountManager";

async function AccountLoader() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const role = (session.user as { role?: string | null }).role || "admin";

  return (
    <AccountManager
      initialName={session.user.name}
      email={session.user.email}
      role={role}
    />
  );
}

export default function DashboardAccountPage() {
  return (
    <Suspense
      fallback={
        <p className="text-muted-foreground text-sm">Loading account...</p>
      }
    >
      <AccountLoader />
    </Suspense>
  );
}
