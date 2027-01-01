"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  SelectInput,
  StatusBanner,
  TagListInput,
  TextArea,
  TextInput,
} from "@/components/dashboard/FormControls";

type SocialPlatform =
  | "linkedin"
  | "github"
  | "facebook"
  | "instagram"
  | "x"
  | "youtube"
  | "website"
  | "other";

interface AboutCardData {
  icon: string;
  title: string;
  value: string;
  color?: string;
  colSpan?: number;
}

interface SocialLinkData {
  label: string;
  href: string;
  platform?: SocialPlatform;
}

interface ProfileData {
  hero: {
    badge: string;
    greeting?: string;
    name: string;
    phrases: string[];
    bio: string;
    primaryCtaLabel?: string;
    secondaryCtaLabel?: string;
    secondaryCtaHref?: string;
    marquee: string[];
  };
  codeCard: {
    filename?: string;
    name: string;
    from: string;
    stack: string[];
    learning: string[];
    goal: string;
    funFact?: string;
    comment?: string;
  };
  about: {
    eyebrow?: string;
    title: string;
    primaryParagraph: string;
    secondaryParagraph?: string;
    cards: AboutCardData[];
  };
  connect: {
    headingPrefix?: string;
    headingHighlight?: string;
    description: string;
    email: string;
    portfolioUrl?: string;
    portfolioLabel?: string;
    githubUrl?: string;
    githubLabel?: string;
  };
  socials: SocialLinkData[];
  footer: {
    copyrightName: string;
    tagline?: string;
  };
}

const DEFAULT_PROFILE: ProfileData = {
  hero: {
    badge: "PHP & Laravel Developer",
    greeting: "Hi, I'm",
    name: "",
    phrases: [],
    bio: "",
    primaryCtaLabel: "Contact me",
    secondaryCtaLabel: "View Experience",
    secondaryCtaHref: "#experience",
    marquee: [],
  },
  codeCard: {
    filename: "asaduzzaman.ts",
    name: "",
    from: "Bangladesh",
    stack: [],
    learning: [],
    goal: "",
    funFact: "",
    comment: "// keep learning, keep building",
  },
  about: {
    eyebrow: "01 / About",
    title: "",
    primaryParagraph: "",
    secondaryParagraph: "",
    cards: [],
  },
  connect: {
    headingPrefix: "Let's",
    headingHighlight: "connect",
    description: "",
    email: "",
    portfolioUrl: "",
    portfolioLabel: "",
    githubUrl: "",
    githubLabel: "",
  },
  socials: [],
  footer: {
    copyrightName: "",
    tagline: "Keep Learning · Keep Building · Keep Growing",
  },
};

export function ProfileManager() {
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (res.status === 404) {
          setStatus({
            type: "error",
            message:
              "No profile found in MongoDB yet. Fill the form and save, or run `npm run seed`.",
          });
          return;
        }
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load profile");
        }
        const d = json.data;
        setProfile({
          hero: { ...DEFAULT_PROFILE.hero, ...(d.hero ?? {}) },
          codeCard: { ...DEFAULT_PROFILE.codeCard, ...(d.codeCard ?? {}) },
          about: {
            ...DEFAULT_PROFILE.about,
            ...(d.about ?? {}),
            cards: d.about?.cards ?? [],
          },
          connect: { ...DEFAULT_PROFILE.connect, ...(d.connect ?? {}) },
          socials: d.socials ?? [],
          footer: { ...DEFAULT_PROFILE.footer, ...(d.footer ?? {}) },
        });
      } catch (err) {
        setStatus({
          type: "error",
          message:
            err instanceof Error ? err.message : "Failed to load profile",
        });
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save profile");
      }
      setStatus({ type: "success", message: "Profile saved successfully." });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-muted-foreground text-sm">Loading profile...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Profile &amp; Homepage Content
          </h2>
          <p className="text-muted-foreground text-sm">
            Edit Hero, Code Card, About, Connect, Socials, and Footer in one
            place.
          </p>
        </div>
        <Button type="submit" disabled={saving} className="h-10 rounded-xl px-5">
          <Save className="size-4" />
          {saving ? "Saving..." : "Save Profile"}
        </Button>
      </div>

      {status && (
        <StatusBanner
          type={status.type}
          message={status.message}
          onClose={() => setStatus(null)}
        />
      )}

      {/* Hero Section */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-lg">Hero Section</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Badge Text">
              <TextInput
                required
                value={profile.hero.badge}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    hero: { ...p.hero, badge: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Greeting">
              <TextInput
                value={profile.hero.greeting ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    hero: { ...p.hero, greeting: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Display Name" className="sm:col-span-2">
              <TextInput
                required
                value={profile.hero.name}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    hero: { ...p.hero, name: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Primary Button Label">
              <TextInput
                value={profile.hero.primaryCtaLabel ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    hero: { ...p.hero, primaryCtaLabel: e.target.value },
                  }))
                }
                placeholder="Enter primary button label..."
              />
            </Field>
            <Field label="Secondary Button Label">
              <TextInput
                value={profile.hero.secondaryCtaLabel ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    hero: { ...p.hero, secondaryCtaLabel: e.target.value },
                  }))
                }
                placeholder="Enter secondary button label..."
              />
            </Field>
            <Field label="Secondary Button Link" className="sm:col-span-2">
              <TextInput
                value={profile.hero.secondaryCtaHref ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    hero: { ...p.hero, secondaryCtaHref: e.target.value },
                  }))
                }
                placeholder="Enter link URL or #section..."
              />
            </Field>
          </div>
          <Field label="Bio">
            <TextArea
              required
              value={profile.hero.bio}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  hero: { ...p.hero, bio: e.target.value },
                }))
              }
            />
          </Field>
          <TagListInput
            label="Typewriter Phrases"
            values={profile.hero.phrases}
            onChange={(phrases) =>
              setProfile((p) => ({ ...p, hero: { ...p.hero, phrases } }))
            }
          />
          <TagListInput
            label="Tech Marquee Items"
            values={profile.hero.marquee}
            onChange={(marquee) =>
              setProfile((p) => ({ ...p, hero: { ...p.hero, marquee } }))
            }
          />
        </CardContent>
      </Card>

      {/* Code Card */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-lg">Code Card</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Filename">
              <TextInput
                value={profile.codeCard.filename ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    codeCard: { ...p.codeCard, filename: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Name">
              <TextInput
                required
                value={profile.codeCard.name}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    codeCard: { ...p.codeCard, name: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="From">
              <TextInput
                required
                value={profile.codeCard.from}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    codeCard: { ...p.codeCard, from: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Goal">
              <TextInput
                required
                value={profile.codeCard.goal}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    codeCard: { ...p.codeCard, goal: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Fun Fact">
              <TextInput
                value={profile.codeCard.funFact ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    codeCard: { ...p.codeCard, funFact: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Comment">
              <TextInput
                value={profile.codeCard.comment ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    codeCard: { ...p.codeCard, comment: e.target.value },
                  }))
                }
              />
            </Field>
          </div>
          <TagListInput
            label="Primary Stack"
            values={profile.codeCard.stack}
            onChange={(stack) =>
              setProfile((p) => ({
                ...p,
                codeCard: { ...p.codeCard, stack },
              }))
            }
          />
          <TagListInput
            label="Currently Learning"
            values={profile.codeCard.learning}
            onChange={(learning) =>
              setProfile((p) => ({
                ...p,
                codeCard: { ...p.codeCard, learning },
              }))
            }
          />
        </CardContent>
      </Card>

      {/* About Section */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-lg">About Section</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow">
              <TextInput
                value={profile.about.eyebrow ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    about: { ...p.about, eyebrow: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Heading">
              <TextInput
                required
                value={profile.about.title}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    about: { ...p.about, title: e.target.value },
                  }))
                }
              />
            </Field>
          </div>
          <Field label="Primary Paragraph">
            <TextArea
              required
              value={profile.about.primaryParagraph}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  about: { ...p.about, primaryParagraph: e.target.value },
                }))
              }
            />
          </Field>
          <Field label="Secondary Paragraph">
            <TextArea
              value={profile.about.secondaryParagraph ?? ""}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  about: { ...p.about, secondaryParagraph: e.target.value },
                }))
              }
            />
          </Field>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">About Info Cards</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={() =>
                  setProfile((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      cards: [
                        ...p.about.cards,
                        { icon: "Zap", title: "", value: "", color: "sky", colSpan: 2 },
                      ],
                    },
                  }))
                }
              >
                <Plus className="size-3.5" />
                Add Card
              </Button>
            </div>
            {profile.about.cards.map((card, idx) => (
              <div
                key={idx}
                className="bg-muted/40 grid gap-3 rounded-xl border p-3 sm:grid-cols-12"
              >
                <TextInput
                  className="sm:col-span-3"
                  placeholder="Title"
                  value={card.title}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        cards: p.about.cards.map((c, i) =>
                          i === idx ? { ...c, title: e.target.value } : c
                        ),
                      },
                    }))
                  }
                />
                <TextInput
                  className="sm:col-span-5"
                  placeholder="Value"
                  value={card.value}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        cards: p.about.cards.map((c, i) =>
                          i === idx ? { ...c, value: e.target.value } : c
                        ),
                      },
                    }))
                  }
                />
                <TextInput
                  className="sm:col-span-2"
                  placeholder="Enter icon name..."
                  value={card.icon}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        cards: p.about.cards.map((c, i) =>
                          i === idx ? { ...c, icon: e.target.value } : c
                        ),
                      },
                    }))
                  }
                />
                <div className="flex items-center justify-end gap-2 sm:col-span-2">
                  <TextInput
                    type="number"
                    min={1}
                    max={6}
                    value={card.colSpan ?? 2}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          cards: p.about.cards.map((c, i) =>
                            i === idx
                              ? { ...c, colSpan: Number(e.target.value) || 2 }
                              : c
                          ),
                        },
                      }))
                    }
                    title="Grid column span (1-6)"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="hover:text-destructive shrink-0"
                    onClick={() =>
                      setProfile((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          cards: p.about.cards.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Connect & Socials */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-lg">Connect &amp; Social Links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Heading Prefix">
              <TextInput
                value={profile.connect.headingPrefix ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    connect: { ...p.connect, headingPrefix: e.target.value },
                  }))
                }
                placeholder="Enter heading prefix..."
              />
            </Field>
            <Field label="Heading Highlight">
              <TextInput
                value={profile.connect.headingHighlight ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    connect: { ...p.connect, headingHighlight: e.target.value },
                  }))
                }
                placeholder="Enter highlighted word..."
              />
            </Field>
            <Field label="Contact Email">
              <TextInput
                type="email"
                required
                value={profile.connect.email}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    connect: { ...p.connect, email: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="GitHub URL">
              <TextInput
                value={profile.connect.githubUrl ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    connect: { ...p.connect, githubUrl: e.target.value },
                  }))
                }
                placeholder="Enter profile URL..."
              />
            </Field>
            <Field
              label="GitHub Button Label"
              hint="Auto-derived from GitHub URL if left empty."
            >
              <TextInput
                value={profile.connect.githubLabel ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    connect: { ...p.connect, githubLabel: e.target.value },
                  }))
                }
                placeholder="Enter button label..."
              />
            </Field>
            <Field label="Portfolio URL">
              <TextInput
                value={profile.connect.portfolioUrl ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    connect: { ...p.connect, portfolioUrl: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Portfolio Label" className="sm:col-span-2">
              <TextInput
                value={profile.connect.portfolioLabel ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    connect: { ...p.connect, portfolioLabel: e.target.value },
                  }))
                }
              />
            </Field>
          </div>
          <Field label="Connect Description">
            <TextArea
              required
              value={profile.connect.description}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  connect: { ...p.connect, description: e.target.value },
                }))
              }
            />
          </Field>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Social Links</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={() =>
                  setProfile((p) => ({
                    ...p,
                    socials: [
                      ...p.socials,
                      { label: "", href: "", platform: "other" },
                    ],
                  }))
                }
              >
                <Plus className="size-3.5" />
                Add Social
              </Button>
            </div>
            {profile.socials.map((social, idx) => (
              <div
                key={idx}
                className="bg-muted/40 grid gap-3 rounded-xl border p-3 sm:grid-cols-12"
              >
                <TextInput
                  className="sm:col-span-3"
                  placeholder="Enter link label..."
                  value={social.label}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      socials: p.socials.map((s, i) =>
                        i === idx ? { ...s, label: e.target.value } : s
                      ),
                    }))
                  }
                />
                <TextInput
                  className="sm:col-span-5"
                  placeholder="Enter URL..."
                  value={social.href}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      socials: p.socials.map((s, i) =>
                        i === idx ? { ...s, href: e.target.value } : s
                      ),
                    }))
                  }
                />
                <SelectInput
                  className="sm:col-span-3"
                  value={social.platform ?? "other"}
                  onChange={(e) =>
                    setProfile((p) => ({
                      ...p,
                      socials: p.socials.map((s, i) =>
                        i === idx
                          ? { ...s, platform: e.target.value as SocialPlatform }
                          : s
                      ),
                    }))
                  }
                >
                  <option value="linkedin">LinkedIn</option>
                  <option value="github">GitHub</option>
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                  <option value="x">X / Twitter</option>
                  <option value="youtube">YouTube</option>
                  <option value="website">Website</option>
                  <option value="other">Other</option>
                </SelectInput>
                <div className="flex justify-end sm:col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="hover:text-destructive"
                    onClick={() =>
                      setProfile((p) => ({
                        ...p,
                        socials: p.socials.filter((_, i) => i !== idx),
                      }))
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <Card className="rounded-2xl border p-6 ring-0">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-lg">Footer</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 p-0 sm:grid-cols-2">
          <Field label="Copyright Name">
            <TextInput
              required
              value={profile.footer.copyrightName}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  footer: { ...p.footer, copyrightName: e.target.value },
                }))
              }
            />
          </Field>
          <Field label="Tagline">
            <TextInput
              value={profile.footer.tagline ?? ""}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  footer: { ...p.footer, tagline: e.target.value },
                }))
              }
            />
          </Field>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving} className="h-11 rounded-xl px-6">
          <Save className="size-4" />
          {saving ? "Saving..." : "Save Profile"}
        </Button>
      </div>
    </form>
  );
}
