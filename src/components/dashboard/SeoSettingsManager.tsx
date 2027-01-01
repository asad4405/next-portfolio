"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Globe,
  ImageIcon,
  Info,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  DEFAULT_SITE_SETTINGS,
  type AssetSlot,
  type SiteSettingsData,
} from "@/lib/site-settings-defaults";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  StatusBanner,
  TagListInput,
  TextArea,
  TextInput,
} from "@/components/dashboard/FormControls";

interface AssetFieldConfig {
  slot: AssetSlot;
  field:
    | "logoLightUrl"
    | "logoDarkUrl"
    | "faviconSvgUrl"
    | "faviconIcoUrl"
    | "appleIconUrl"
    | "ogImageUrl";
  label: string;
  hint: string;
  accept: string;
  darkBg?: boolean;
}

const ASSET_FIELDS: AssetFieldConfig[] = [
  {
    slot: "logo-light",
    field: "logoLightUrl",
    label: "Logo (Light Mode)",
    hint: "Shown on light theme header, footer & login page. SVG/PNG recommended.",
    accept: "image/svg+xml,image/png,image/webp,image/jpeg",
  },
  {
    slot: "logo-dark",
    field: "logoDarkUrl",
    label: "Logo (Dark Mode)",
    hint: "Shown on dark theme header, footer & login page. SVG/PNG recommended.",
    accept: "image/svg+xml,image/png,image/webp,image/jpeg",
    darkBg: true,
  },
  {
    slot: "favicon-svg",
    field: "faviconSvgUrl",
    label: "Favicon (SVG / PNG)",
    hint: "Primary browser tab & Google Search favicon (square, e.g. 48×48+).",
    accept: "image/svg+xml,image/png,image/webp",
  },
  {
    slot: "favicon-ico",
    field: "faviconIcoUrl",
    label: "Favicon (ICO Fallback)",
    hint: "Classic .ico favicon fallback for older browsers & Google.",
    accept: ".ico,image/x-icon,image/vnd.microsoft.icon,image/png",
  },
  {
    slot: "apple-icon",
    field: "appleIconUrl",
    label: "Apple Touch Icon",
    hint: "Home-screen icon for iOS/iPadOS devices (180×180 PNG/SVG).",
    accept: "image/png,image/svg+xml,image/webp",
  },
  {
    slot: "og-image",
    field: "ogImageUrl",
    label: "Social Share / OG Image",
    hint: "Preview image for Facebook, LinkedIn, WhatsApp & X (1200×630 PNG/JPG).",
    accept: "image/png,image/jpeg,image/webp",
  },
];

export function SeoSettingsManager() {
  const [settings, setSettings] = useState<SiteSettingsData>(
    DEFAULT_SITE_SETTINGS
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<AssetSlot | null>(null);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/settings", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load SEO settings");
        }
        if (active) setSettings(json.data);
      } catch (err) {
        if (active) {
          setStatus({
            type: "error",
            message:
              err instanceof Error ? err.message : "Failed to load settings",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save settings");
      }
      setSettings(json.data);
      setStatus({
        type: "success",
        message: "SEO & branding settings saved! Cache revalidated.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(config: AssetFieldConfig, file: File | undefined) {
    if (!file) return;
    setUploadingSlot(config.slot);
    setStatus(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/assets/${config.slot}`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Upload failed");
      }
      setSettings((prev) => ({
        ...prev,
        [config.field]: json.data.url,
      }));
      setStatus({
        type: "success",
        message: json.message
          ? `${config.label}: ${json.message}.`
          : `${config.label} uploaded and saved.`,
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      setUploadingSlot(null);
    }
  }

  async function handleResetAsset(config: AssetFieldConfig) {
    setUploadingSlot(config.slot);
    setStatus(null);
    try {
      const res = await fetch(`/api/assets/${config.slot}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Reset failed");
      }
      setSettings((prev) => ({
        ...prev,
        [config.field]: json.data.url,
      }));
      setStatus({
        type: "success",
        message: `${config.label} reset to default.`,
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Reset failed",
      });
    } finally {
      setUploadingSlot(null);
    }
  }

  if (loading) {
    return (
      <p className="text-muted-foreground text-sm">
        Loading SEO &amp; branding settings...
      </p>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            SEO &amp; Branding
          </h2>
          <p className="text-muted-foreground text-sm">
            Control Google Site Name, meta tags, favicon, logos, OG image, and
            JSON-LD schema.
          </p>
        </div>
        <Button type="submit" disabled={saving} className="h-10 rounded-xl px-5">
          <Save className="size-4" />
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>

      {status && (
        <StatusBanner
          type={status.type}
          message={status.message}
          onClose={() => setStatus(null)}
        />
      )}

      {/* Live Google Search Preview */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="flex flex-row items-center gap-2 p-0 pb-4">
          <Search className="size-4.5 text-sky-500" />
          <CardTitle className="text-base">Live Google Search Preview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="rounded-2xl border bg-[#202124] p-5 text-left text-[#bdc1c6] shadow-inner">
            <div className="flex items-center gap-3">
              <div className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-white p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.faviconSvgUrl || settings.faviconIcoUrl}
                  alt="Favicon preview"
                  className="size-full object-contain"
                />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-medium text-[#dadce0]">
                  {settings.siteName || "Your Site Name"}
                </p>
                <p className="truncate text-xs text-[#9aa0a6]">
                  {settings.siteUrl}
                </p>
              </div>
            </div>
            <p className="mt-2 truncate text-lg font-medium text-[#8ab4f8]">
              {settings.titleDefault}
            </p>
            <p className="mt-1 line-clamp-2 text-sm text-[#bdc1c6]">
              {settings.description}
            </p>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-sky-500/25 bg-sky-500/5 p-3.5 text-xs leading-relaxed text-sky-800 dark:text-sky-200">
            <Info className="mt-0.5 size-4 shrink-0 text-sky-500" />
            <span>
              <strong>Why Google showed &ldquo;Vercel&rdquo;:</strong> On{" "}
              <code>*.vercel.app</code> subdomains, Google needs a top-level{" "}
              <code>WebSite</code> JSON-LD schema with your{" "}
              <strong>Site Name</strong> (now auto-generated from this form).
              After deploying your changes, open{" "}
              <strong>Google Search Console → URL Inspection → Request Indexing</strong>{" "}
              for your homepage so Google updates the site name &amp; favicon.
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Site Identity */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="flex flex-row items-center gap-2 p-0 pb-4">
          <Globe className="size-4.5 text-sky-500" />
          <CardTitle className="text-lg">
            Site Identity (Google Site Name)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Site Name"
              hint='Displayed above the URL in Google Search (replaces "Vercel").'
            >
              <TextInput
                required
                value={settings.siteName}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, siteName: e.target.value }))
                }
              />
            </Field>
            <Field
              label="Short Name"
              hint="Used in Web App Manifest (mobile home screen)."
            >
              <TextInput
                required
                value={settings.siteShortName}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, siteShortName: e.target.value }))
                }
              />
            </Field>
            <Field
              label="Site URL (Canonical Base)"
              hint="No trailing slash, e.g. https://asaduzzamanrifat.vercel.app"
            >
              <TextInput
                type="url"
                required
                value={settings.siteUrl}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, siteUrl: e.target.value }))
                }
              />
            </Field>
            <Field label="Application Name">
              <TextInput
                value={settings.applicationName}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    applicationName: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Language Code" hint="e.g. en">
              <TextInput
                value={settings.language}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, language: e.target.value }))
                }
              />
            </Field>
            <Field label="OpenGraph Locale" hint="e.g. en_US">
              <TextInput
                value={settings.locale}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, locale: e.target.value }))
                }
              />
            </Field>
            <Field
              label="Homepage Project Count"
              hint="How many projects appear on the homepage (0 hides the section)."
            >
              <TextInput
                type="number"
                min={0}
                max={12}
                value={settings.homeProjectLimit}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    homeProjectLimit: Math.max(
                      0,
                      Math.min(12, Number(e.target.value) || 0)
                    ),
                  }))
                }
              />
            </Field>
            <Field
              label="Homepage Blog Count"
              hint="How many posts appear on the homepage (0 hides the section)."
            >
              <TextInput
                type="number"
                min={0}
                max={12}
                value={settings.homeBlogLimit}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    homeBlogLimit: Math.max(
                      0,
                      Math.min(12, Number(e.target.value) || 0)
                    ),
                  }))
                }
              />
            </Field>
          </div>
          <TagListInput
            label="Alternate Site Names (WebSite JSON-LD)"
            values={settings.siteAlternateNames}
            onChange={(siteAlternateNames) =>
              setSettings((s) => ({ ...s, siteAlternateNames }))
            }
            placeholder="Add alternate site name..."
          />
        </CardContent>
      </Card>

      {/* Logos, Favicon & OG Image */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="flex flex-row items-center gap-2 p-0 pb-4">
          <ImageIcon className="size-4.5 text-indigo-500" />
          <div>
            <CardTitle className="text-lg">
              Logos, Favicon &amp; Social Image
            </CardTitle>
            <p className="text-muted-foreground text-xs">
              PNG/JPG/WEBP/GIF upload directly to ImgBB. SVG/ICO files are
              stored in MongoDB since ImgBB doesn&apos;t support those formats.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="grid gap-4 md:grid-cols-2">
            {ASSET_FIELDS.map((config) => {
              const currentUrl = settings[config.field];
              const isUploading = uploadingSlot === config.slot;
              return (
                <div
                  key={config.slot}
                  className="bg-muted/30 flex flex-col gap-3 rounded-2xl border p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{config.label}</p>
                      <p className="text-muted-foreground text-xs">
                        {config.hint}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`flex h-20 items-center justify-center overflow-hidden rounded-xl border p-3 ${
                      config.darkBg ? "bg-slate-950" : "bg-white"
                    }`}
                  >
                    {currentUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={currentUrl}
                        alt={config.label}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-muted-foreground text-xs">
                        No image
                      </span>
                    )}
                  </div>

                  <TextInput
                    value={currentUrl}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        [config.field]: e.target.value,
                      }))
                    }
                    placeholder="Enter image URL or upload..."
                  />

                  <div className="flex flex-wrap gap-2">
                    <label className="bg-background hover:bg-muted inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors">
                      <Upload className="size-3.5" />
                      {isUploading ? "Uploading..." : "Upload File"}
                      <input
                        type="file"
                        className="hidden"
                        accept={config.accept}
                        disabled={isUploading}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          void handleUpload(config, file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isUploading}
                      onClick={() => handleResetAsset(config)}
                      className="h-9 rounded-xl text-xs"
                    >
                      <RotateCcw className="size-3.5" />
                      Reset Default
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 pt-2 sm:grid-cols-2">
            <Field label="Logo Alt Text">
              <TextInput
                value={settings.logoAlt}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, logoAlt: e.target.value }))
                }
              />
            </Field>
            <Field label="OG Image Alt Text">
              <TextInput
                value={settings.ogImageAlt}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, ogImageAlt: e.target.value }))
                }
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      {/* SEO Meta Tags */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="flex flex-row items-center gap-2 p-0 pb-4">
          <Sparkles className="size-4.5 text-emerald-500" />
          <CardTitle className="text-lg">
            SEO Meta Tags, Robots &amp; Verification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Default Meta Title"
              hint="Aim for 50–60 characters."
              className="sm:col-span-2"
            >
              <TextInput
                required
                value={settings.titleDefault}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, titleDefault: e.target.value }))
                }
              />
            </Field>
            <Field
              label="Title Template"
              hint="e.g. %s | Md. Asaduzzaman Rifat"
            >
              <TextInput
                value={settings.titleTemplate}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, titleTemplate: e.target.value }))
                }
              />
            </Field>
            <Field label="Twitter / X Handle" hint="e.g. @asad4405">
              <TextInput
                value={settings.twitterHandle}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, twitterHandle: e.target.value }))
                }
              />
            </Field>
          </div>

          <Field
            label="Meta Description"
            hint={`${settings.description.length} characters (140–160 recommended).`}
          >
            <TextArea
              required
              value={settings.description}
              onChange={(e) =>
                setSettings((s) => ({ ...s, description: e.target.value }))
              }
            />
          </Field>

          <TagListInput
            label="SEO Keywords"
            values={settings.keywords}
            onChange={(keywords) => setSettings((s) => ({ ...s, keywords }))}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Author Name">
              <TextInput
                value={settings.authorName}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, authorName: e.target.value }))
                }
              />
            </Field>
            <Field label="Creator">
              <TextInput
                value={settings.creator}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, creator: e.target.value }))
                }
              />
            </Field>
            <Field label="Publisher">
              <TextInput
                value={settings.publisher}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, publisher: e.target.value }))
                }
              />
            </Field>
            <Field label="Category">
              <TextInput
                value={settings.category}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, category: e.target.value }))
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Google Search Console Verification Code"
              hint="Just the content value of google-site-verification meta tag."
            >
              <TextInput
                value={settings.googleSiteVerification}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    googleSiteVerification: e.target.value,
                  }))
                }
                placeholder="Enter verification code..."
              />
            </Field>
            <Field label="Bing Webmaster Verification Code">
              <TextInput
                value={settings.bingSiteVerification}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    bingSiteVerification: e.target.value,
                  }))
                }
                placeholder="Enter verification code..."
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Theme Color (Light)">
              <TextInput
                value={settings.themeColorLight}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    themeColorLight: e.target.value,
                  }))
                }
                placeholder="Enter hex color..."
              />
            </Field>
            <Field label="Theme Color (Dark)">
              <TextInput
                value={settings.themeColorDark}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, themeColorDark: e.target.value }))
                }
                placeholder="Enter hex color..."
              />
            </Field>
            <Field label="Manifest BG Color">
              <TextInput
                value={settings.manifestBgColor}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    manifestBgColor: e.target.value,
                  }))
                }
                placeholder="Enter hex color..."
              />
            </Field>
            <Field label="Manifest Theme Color">
              <TextInput
                value={settings.manifestThemeColor}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    manifestThemeColor: e.target.value,
                  }))
                }
                placeholder="Enter hex color..."
              />
            </Field>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={settings.robotsIndex}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, robotsIndex: e.target.checked }))
                }
                className="size-4 accent-sky-500"
              />
              Allow search engines to index (robots: index)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={settings.robotsFollow}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, robotsFollow: e.target.checked }))
                }
                className="size-4 accent-sky-500"
              />
              Allow search engines to follow links (robots: follow)
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Structured Data (Person JSON-LD) */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-lg">
            Structured Data (Person JSON-LD)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Full Name">
              <TextInput
                required
                value={settings.person.name}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    person: { ...s.person, name: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Job Title">
              <TextInput
                value={settings.person.jobTitle}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    person: { ...s.person, jobTitle: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Company">
              <TextInput
                value={settings.person.company}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    person: { ...s.person, company: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Email">
              <TextInput
                type="email"
                value={settings.person.email}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    person: { ...s.person, email: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="City / Locality">
              <TextInput
                value={settings.person.locality}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    person: { ...s.person, locality: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Country / Nationality">
              <TextInput
                value={settings.person.nationality}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    person: { ...s.person, nationality: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Country Code" hint="ISO 2-letter code, e.g. BD">
              <TextInput
                value={settings.person.countryCode}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    person: { ...s.person, countryCode: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="University / Alumni Of" className="lg:col-span-2">
              <TextInput
                value={settings.person.alumniName}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    person: { ...s.person, alumniName: e.target.value },
                  }))
                }
              />
            </Field>
          </div>
          <TagListInput
            label="Alternate Names"
            values={settings.person.alternateNames}
            onChange={(alternateNames) =>
              setSettings((s) => ({
                ...s,
                person: { ...s.person, alternateNames },
              }))
            }
          />
          <TagListInput
            label="Knows About (Skills)"
            values={settings.person.knowsAbout}
            onChange={(knowsAbout) =>
              setSettings((s) => ({
                ...s,
                person: { ...s.person, knowsAbout },
              }))
            }
          />
          <TagListInput
            label="Same As (Social Profile URLs)"
            values={settings.person.sameAs}
            onChange={(sameAs) =>
              setSettings((s) => ({ ...s, person: { ...s.person, sameAs } }))
            }
            placeholder="Enter social profile URL..."
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving} className="h-11 rounded-xl px-6">
          <Save className="size-4" />
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </form>
  );
}
