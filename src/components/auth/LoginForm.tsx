"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, LogIn } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, StatusBanner, TextInput } from "@/components/dashboard/FormControls";

function getSafeCallbackUrl(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/dashboard";
  }
  return raw;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const initialError =
    searchParams.get("error") === "forbidden"
      ? "This account does not have admin access."
      : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const { error: authError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message || "Invalid email or password.");
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in right now."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-6 py-12">
      <div className="absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-sky-500/20 blur-3xl" />
      <div className="absolute -right-24 -bottom-24 -z-10 size-96 rounded-full bg-indigo-500/20 blur-3xl" />

      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Link href="/" className="transition-opacity hover:opacity-90">
            <Image
              src="/logo-light.svg"
              alt="ASAD"
              width={120}
              height={32}
              className="h-8 w-auto dark:hidden"
              priority
            />
            <Image
              src="/logo-dark.svg"
              alt="ASAD"
              width={120}
              height={32}
              className="hidden h-8 w-auto dark:block"
              priority
            />
          </Link>
          <div className="bg-card/80 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium backdrop-blur-md">
            <Lock className="size-3.5 text-sky-500" />
            Admin Dashboard
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Sign in to continue
          </h1>
          <p className="text-muted-foreground text-sm">
            Manage your portfolio content, stacks, experiences, and messages.
          </p>
        </div>

        <Card className="bg-card/85 rounded-3xl border p-6 shadow-xl ring-0 backdrop-blur-md sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <StatusBanner type="error" message={error} />}

            <Field label="Email Address">
              <TextInput
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
              />
            </Field>

            <Field label="Password">
              <TextInput
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </Field>

            <Button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-linear-to-r from-sky-500 to-indigo-600 text-sm font-semibold text-white hover:opacity-95"
            >
              <LogIn className="size-4" />
              {submitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
