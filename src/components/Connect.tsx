"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { GitHubIcon } from "@/components/Icons";
import { SocialIcon } from "@/components/DynamicIcon";
import { gradientText } from "@/data/portfolio";
import {
  extractDisplayLabel,
  type ProfileDTO,
} from "@/lib/homepage-types";

interface ContactFormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMPTY_FORM: ContactFormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export function Connect({ profile }: { profile: ProfileDTO }) {
  const { connect, socials } = profile;
  const githubUrl =
    connect.githubUrl ||
    socials.find((s) => s.platform === "github")?.href ||
    "";
  const githubLabel =
    connect.githubLabel || (githubUrl ? extractDisplayLabel(githubUrl) : "");

  const [form, setForm] = useState<ContactFormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function updateField<K extends keyof ContactFormState>(
    key: K,
    value: ContactFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function errorFor(key: keyof ContactFormState): string | null {
    return fieldErrors[key]?.[0] ?? null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    setFieldErrors({});

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        if (json.details && typeof json.details === "object") {
          setFieldErrors(json.details as Record<string, string[]>);
        }
        throw new Error(json.error || "Could not send your message.");
      }

      setForm(EMPTY_FORM);
      setStatus({
        type: "success",
        message: "Thanks for reaching out! Your message has been sent.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "bg-background/80 border-input text-foreground placeholder:text-muted-foreground focus-visible:border-sky-500 focus-visible:ring-sky-500/20 w-full rounded-xl border px-4 text-sm outline-none backdrop-blur-md transition-colors focus-visible:ring-3 disabled:opacity-50";

  return (
    <section
      id="connect"
      aria-labelledby="connect-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-24"
    >
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-4xl border bg-linear-to-br from-sky-500/15 via-indigo-500/10 to-fuchsia-500/15 p-6 sm:p-10 lg:p-14">
          <div className="absolute -top-20 left-1/4 -z-10 size-72 animate-float rounded-full bg-sky-500/20 blur-3xl motion-reduce:animate-none" />
          <div className="absolute -right-10 -bottom-20 -z-10 size-72 animate-float-slow rounded-full bg-fuchsia-500/20 blur-3xl motion-reduce:animate-none" />

          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Left: Heading & Socials */}
            <div className="flex flex-col items-start text-left">
              <div className="mb-6 grid size-14 place-items-center rounded-2xl bg-linear-to-br from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/30">
                <Compass className="size-7" />
              </div>

              <h2
                id="connect-heading"
                className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
              >
                {connect.headingPrefix || "Let's"}{" "}
                <span className={gradientText}>
                  {connect.headingHighlight || "connect"}
                </span>
              </h2>
              <p className="text-muted-foreground mt-4 max-w-lg text-base leading-relaxed sm:text-lg">
                {connect.description}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                {connect.email && (
                  <a
                    href={`mailto:${connect.email}`}
                    className="bg-foreground text-background inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <Mail className="size-4" />
                    {connect.email}
                  </a>
                )}
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-background/70 hover:bg-background inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold backdrop-blur-md transition-all hover:-translate-y-0.5"
                  >
                    <GitHubIcon className="size-4" />
                    {githubLabel}
                    <ArrowUpRight className="size-4" />
                  </a>
                )}
              </div>

              {socials.length > 0 && (
                <div className="mt-7 flex flex-wrap gap-2.5">
                  {socials.map(({ label, href, platform }) => (
                    <a
                      key={`${label}-${href}`}
                      href={href}
                      target="_blank"
                      rel="me noopener noreferrer"
                      className="bg-background/70 hover:bg-background inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium backdrop-blur-md transition-all hover:-translate-y-0.5"
                    >
                      <SocialIcon platform={platform} className="size-4" />
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Contact Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-card/85 space-y-4 rounded-3xl border p-6 text-left shadow-xl backdrop-blur-xl sm:p-7"
            >
              <div>
                <h3 className="text-xl font-bold tracking-tight">
                  Send a Message
                </h3>
                <p className="text-muted-foreground mt-1 text-sm">
                  Messages go straight to my inbox.
                </p>
              </div>

              {status && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
                    status.type === "success"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-destructive/30 bg-destructive/10 text-destructive"
                  }`}
                >
                  {status.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  )}
                  <span>{status.message}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium">Your Name *</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Enter your name..."
                    disabled={submitting}
                    className={`${inputClass} h-11`}
                  />
                  {errorFor("name") && (
                    <span className="text-destructive text-xs font-medium">
                      {errorFor("name")}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium">Email Address *</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="Enter your email address..."
                    disabled={submitting}
                    className={`${inputClass} h-11`}
                  />
                  {errorFor("email") && (
                    <span className="text-destructive text-xs font-medium">
                      {errorFor("email")}
                    </span>
                  )}
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Subject (Optional)</span>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => updateField("subject", e.target.value)}
                  placeholder="Enter subject..."
                  disabled={submitting}
                  className={`${inputClass} h-11`}
                />
                {errorFor("subject") && (
                  <span className="text-destructive text-xs font-medium">
                    {errorFor("subject")}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Message *</span>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  placeholder="Write your message..."
                  disabled={submitting}
                  className={`${inputClass} resize-y py-3`}
                />
                {errorFor("message") && (
                  <span className="text-destructive text-xs font-medium">
                    {errorFor("message")}
                  </span>
                )}
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-linear-to-r from-sky-500 to-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="size-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default Connect;
