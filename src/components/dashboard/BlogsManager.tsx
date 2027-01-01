"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Eye,
  Home,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  StatusBanner,
  TagListInput,
  TextArea,
  TextInput,
} from "@/components/dashboard/FormControls";

interface BlogSeoForm {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
}

interface BlogRecord {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  author: string;
  readTime: string;
  published: boolean;
  featured: boolean;
  showOnHome: boolean;
  publishedAt: string | null;
  seo: BlogSeoForm;
}

const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  category: "Development",
  tags: [] as string[],
  author: "Md. Asaduzzaman Rifat",
  readTime: "",
  published: true,
  featured: false,
  showOnHome: true,
  seo: {
    metaTitle: "",
    metaDescription: "",
    metaKeywords: [] as string[],
    ogImage: "",
    canonicalUrl: "",
    noIndex: false,
  },
};

export function BlogsManager() {
  const [records, setRecords] = useState<BlogRecord[]>([]);
  const [homeBlogLimit, setHomeBlogLimit] = useState<number>(3);
  const [savingLimit, setSavingLimit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<
    "cover" | "og" | "content" | null
  >(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function clearFieldError(field: string) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function fieldError(field: string): string | null {
    const errs = fieldErrors[field];
    return errs && errs.length > 0 ? errs[0] : null;
  }

  async function refreshBlogs() {
    const res = await fetch("/api/blogs?all=true", { cache: "no-store" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to load blog posts");
    }
    setRecords(json.data);
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [blogsRes, settingsRes] = await Promise.all([
          fetch("/api/blogs?all=true", { cache: "no-store" }),
          fetch("/api/settings", { cache: "no-store" }),
        ]);
        const [blogsJson, settingsJson] = await Promise.all([
          blogsRes.json(),
          settingsRes.json(),
        ]);

        if (!blogsRes.ok || !blogsJson.success) {
          throw new Error(blogsJson.error || "Failed to load blog posts");
        }
        if (active) {
          setRecords(blogsJson.data);
          if (
            settingsRes.ok &&
            settingsJson.success &&
            typeof settingsJson.data?.homeBlogLimit === "number"
          ) {
            setHomeBlogLimit(settingsJson.data.homeBlogLimit);
          }
        }
      } catch (err) {
        if (active) {
          setStatus({
            type: "error",
            message: err instanceof Error ? err.message : "Failed to load data",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function saveHomeLimit() {
    setSavingLimit(true);
    setStatus(null);
    try {
      const safeLimit = Math.max(0, Math.min(12, Math.floor(homeBlogLimit)));
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ homeBlogLimit: safeLimit }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to update homepage limit");
      }
      setHomeBlogLimit(safeLimit);
      setStatus({
        type: "success",
        message: `Homepage will now show up to ${safeLimit} blog post(s).`,
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Update failed",
      });
    } finally {
      setSavingLimit(false);
    }
  }

  function startCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setShowForm(true);
    setStatus(null);
  }

  function startEdit(record: BlogRecord) {
    setEditingId(record._id);
    setFieldErrors({});
    setForm({
      title: record.title,
      slug: record.slug,
      excerpt: record.excerpt,
      content: record.content,
      coverImage: record.coverImage || "",
      category: record.category || "Development",
      tags: record.tags || [],
      author: record.author || "Md. Asaduzzaman Rifat",
      readTime: record.readTime || "",
      published: Boolean(record.published),
      featured: Boolean(record.featured),
      showOnHome: record.showOnHome !== false,
      seo: {
        metaTitle: record.seo?.metaTitle || "",
        metaDescription: record.seo?.metaDescription || "",
        metaKeywords: record.seo?.metaKeywords || [],
        ogImage: record.seo?.ogImage || "",
        canonicalUrl: record.seo?.canonicalUrl || "",
        noIndex: Boolean(record.seo?.noIndex),
      },
    });
    setShowForm(true);
    setStatus(null);
  }

  async function uploadToImgBB(
    target: "cover" | "og" | "content",
    file: File | undefined
  ) {
    if (!file) return;
    setUploadingTarget(target);
    setStatus(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload/imgbb", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data?.url) {
        throw new Error(json.error || "ImgBB upload failed");
      }

      const uploadedUrl = json.data.url as string;

      if (target === "cover") {
        setForm((prev) => ({ ...prev, coverImage: uploadedUrl }));
      } else if (target === "og") {
        setForm((prev) => ({
          ...prev,
          seo: { ...prev.seo, ogImage: uploadedUrl },
        }));
      } else {
        const alt = file.name.replace(/\.[^.]+$/, "") || "image";
        const snippet = `\n\n![${alt}](${uploadedUrl})\n`;
        setForm((prev) => ({
          ...prev,
          content: `${prev.content}${snippet}`,
        }));
      }

      setStatus({
        type: "success",
        message: "Image uploaded to ImgBB.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "ImgBB upload failed",
      });
    } finally {
      setUploadingTarget(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    setFieldErrors({});

    try {
      const url = editingId ? `/api/blogs/${editingId}` : "/api/blogs";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.details && typeof json.details === "object") {
          setFieldErrors(json.details as Record<string, string[]>);
        }
        throw new Error(json.error || "Save failed");
      }
      setStatus({
        type: "success",
        message: editingId ? "Blog post updated." : "Blog post created.",
      });
      setFieldErrors({});
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await refreshBlogs();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Save failed",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete blog post "${title}"?`)) return;
    setStatus(null);
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Delete failed");
      }
      setRecords((prev) => prev.filter((item) => item._id !== id));
      setStatus({ type: "success", message: `Deleted "${title}".` });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Delete failed",
      });
    }
  }

  const publishedHomeCount = records.filter(
    (r) => r.published && r.showOnHome
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Blog Posts</h2>
          <p className="text-muted-foreground text-sm">
            Write articles with per-post SEO. Full list lives at{" "}
            <Link
              href="/blog"
              target="_blank"
              className="text-sky-600 underline dark:text-sky-400"
            >
              /blog
            </Link>
            .
          </p>
        </div>
        <Button onClick={startCreate} className="h-10 rounded-xl px-4">
          <Plus className="size-4" />
          New Article
        </Button>
      </div>

      {/* Homepage Blog Limit Control */}
      <Card className="rounded-2xl border p-4 ring-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Home className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Homepage Blog Count</p>
              <p className="text-muted-foreground text-xs">
                Currently {publishedHomeCount} published post(s) eligible for
                homepage (set 0 to hide section).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TextInput
              type="number"
              min={0}
              max={12}
              value={homeBlogLimit}
              onChange={(e) =>
                setHomeBlogLimit(
                  Math.max(0, Math.min(12, Number(e.target.value) || 0))
                )
              }
              className="w-20"
              aria-label="Homepage blog display limit"
            />
            <Button
              type="button"
              variant="outline"
              disabled={savingLimit}
              onClick={saveHomeLimit}
              className="h-10 rounded-xl px-4"
            >
              {savingLimit ? "Saving..." : "Update Limit"}
            </Button>
          </div>
        </div>
      </Card>

      {status && (
        <StatusBanner
          type={status.type}
          message={status.message}
          onClose={() => setStatus(null)}
        />
      )}

      {showForm && (
        <Card className="rounded-2xl border p-6 ring-0">
          <CardHeader className="flex flex-row items-center justify-between p-0 pb-4">
            <CardTitle className="text-lg">
              {editingId ? "Edit Blog Post" : "New Blog Post"}
            </CardTitle>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-muted-foreground hover:text-foreground rounded-lg p-1"
              aria-label="Close form"
            >
              <X className="size-5" />
            </button>
          </CardHeader>
          <CardContent className="p-0">
            <form onSubmit={handleSubmit} className="space-y-5">
              {Object.keys(fieldErrors).length > 0 && (
                <div className="border-destructive/40 bg-destructive/10 text-destructive rounded-xl border p-4 text-sm">
                  <p className="font-semibold">
                    Please fix the following errors:
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs">
                    {Object.entries(fieldErrors).map(([key, msgs]) => (
                      <li key={key}>
                        <strong className="capitalize">
                          {key.replace(/\./g, " ")}:
                        </strong>{" "}
                        {msgs.join(", ")}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title" className="sm:col-span-2">
                  <TextInput
                    required
                    value={form.title}
                    onChange={(e) => {
                      clearFieldError("title");
                      setForm((prev) => ({ ...prev, title: e.target.value }));
                    }}
                    placeholder="Building a Portfolio Backend with Next.js 16 & MongoDB"
                  />
                  {fieldError("title") && (
                    <span className="text-destructive text-xs font-medium">
                      {fieldError("title")}
                    </span>
                  )}
                </Field>
                <Field
                  label="URL Slug"
                  hint="Optional — auto-generated from title if left empty."
                >
                  <TextInput
                    value={form.slug}
                    onChange={(e) => {
                      clearFieldError("slug");
                      setForm((prev) => ({ ...prev, slug: e.target.value }));
                    }}
                    placeholder="nextjs-16-mongodb-backend"
                  />
                  {fieldError("slug") && (
                    <span className="text-destructive text-xs font-medium">
                      {fieldError("slug")}
                    </span>
                  )}
                </Field>
                <Field label="Category">
                  <TextInput
                    required
                    value={form.category}
                    onChange={(e) => {
                      clearFieldError("category");
                      setForm((prev) => ({ ...prev, category: e.target.value }));
                    }}
                    placeholder="Daily Life / Travel / Thoughts / Laravel / Next.js"
                  />
                  {fieldError("category") && (
                    <span className="text-destructive text-xs font-medium">
                      {fieldError("category")}
                    </span>
                  )}
                </Field>
                <Field label="Cover Image (ImgBB Upload or URL)">
                  <div className="flex gap-2">
                    <TextInput
                      value={form.coverImage}
                      onChange={(e) => {
                        clearFieldError("coverImage");
                        setForm((prev) => ({
                          ...prev,
                          coverImage: e.target.value,
                        }));
                      }}
                      placeholder="https://i.ibb.co/..."
                    />
                    <label className="bg-secondary text-secondary-foreground hover:bg-secondary/80 inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors">
                      <Upload className="size-3.5" />
                      {uploadingTarget === "cover" ? "Uploading..." : "Upload"}
                      <input
                        type="file"
                        className="hidden"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                        disabled={uploadingTarget !== null}
                        onChange={(e) => {
                          clearFieldError("coverImage");
                          void uploadToImgBB("cover", e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                  {fieldError("coverImage") && (
                    <span className="text-destructive text-xs font-medium">
                      {fieldError("coverImage")}
                    </span>
                  )}
                  {form.coverImage && (
                    <div className="mt-2 overflow-hidden rounded-xl border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.coverImage}
                        alt="Cover preview"
                        className="h-28 w-full object-cover"
                      />
                    </div>
                  )}
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Author">
                    <TextInput
                      value={form.author}
                      onChange={(e) => {
                        clearFieldError("author");
                        setForm((prev) => ({ ...prev, author: e.target.value }));
                      }}
                    />
                    {fieldError("author") && (
                      <span className="text-destructive text-xs font-medium">
                        {fieldError("author")}
                      </span>
                    )}
                  </Field>
                  <Field label="Read Time" hint="Auto if empty">
                    <TextInput
                      value={form.readTime}
                      onChange={(e) => {
                        clearFieldError("readTime");
                        setForm((prev) => ({
                          ...prev,
                          readTime: e.target.value,
                        }));
                      }}
                      placeholder="4 min read"
                    />
                    {fieldError("readTime") && (
                      <span className="text-destructive text-xs font-medium">
                        {fieldError("readTime")}
                      </span>
                    )}
                  </Field>
                </div>
              </div>

              <Field
                label="Excerpt (Summary)"
                hint={`${form.excerpt.trim().length}/500 characters (minimum 10). Shown on blog cards & fallback meta description.`}
              >
                <TextArea
                  required
                  value={form.excerpt}
                  onChange={(e) => {
                    clearFieldError("excerpt");
                    setForm((prev) => ({ ...prev, excerpt: e.target.value }));
                  }}
                  placeholder="Short engaging summary of your post..."
                />
                {fieldError("excerpt") && (
                  <span className="text-destructive text-xs font-medium">
                    {fieldError("excerpt")}
                  </span>
                )}
              </Field>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-foreground text-sm font-medium">
                    Full Post Content (Markdown supported)
                  </span>
                  <label className="bg-secondary text-secondary-foreground hover:bg-secondary/80 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors">
                    <ImagePlus className="size-3.5" />
                    {uploadingTarget === "content"
                      ? "Uploading..."
                      : "Insert Image (ImgBB)"}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                      disabled={uploadingTarget !== null}
                      onChange={(e) => {
                        clearFieldError("content");
                        void uploadToImgBB("content", e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <TextArea
                  required
                  className="min-h-64 font-mono text-xs"
                  value={form.content}
                  onChange={(e) => {
                    clearFieldError("content");
                    setForm((prev) => ({ ...prev, content: e.target.value }));
                  }}
                  placeholder={"## Introduction\n\nWrite your full blog post here..."}
                />
                {fieldError("content") && (
                  <span className="text-destructive block text-xs font-medium">
                    {fieldError("content")}
                  </span>
                )}
                <p className="text-muted-foreground text-xs">
                  {form.content.trim().length} characters (minimum 20). Supports
                  ## headings, **bold**, *italic*, `inline code`, ```code
                  blocks```, - lists, &gt; quotes, [links](url), ![img](url).
                </p>
              </div>

              <TagListInput
                label="Tags"
                values={form.tags}
                onChange={(tags) => setForm((prev) => ({ ...prev, tags }))}
                placeholder="e.g. nextjs, mongodb, laravel"
              />

              {/* Visibility Toggles */}
              <div className="bg-muted/40 flex flex-wrap gap-6 rounded-2xl border p-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        published: e.target.checked,
                      }))
                    }
                    className="size-4 accent-sky-500"
                  />
                  Published (visible on /blog)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={form.showOnHome}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        showOnHome: e.target.checked,
                      }))
                    }
                    className="size-4 accent-sky-500"
                  />
                  Show on Homepage
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        featured: e.target.checked,
                      }))
                    }
                    className="size-4 accent-amber-500"
                  />
                  Featured (prioritized first)
                </label>
              </div>

              {/* Per-Post SEO Fields */}
              <div className="space-y-4 rounded-2xl border p-5">
                <div className="flex items-center gap-2">
                  <Search className="size-4 text-sky-500" />
                  <h4 className="text-sm font-bold">
                    Per-Article SEO Settings (Optional)
                  </h4>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Meta Title"
                    hint="Defaults to article title if empty."
                  >
                    <TextInput
                      value={form.seo.metaTitle}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, metaTitle: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <Field
                    label="OG Image (ImgBB Upload or URL)"
                    hint="Defaults to cover image or site OG image."
                  >
                    <div className="flex gap-2">
                      <TextInput
                        value={form.seo.ogImage}
                        onChange={(e) => {
                          clearFieldError("seo.ogImage");
                          setForm((prev) => ({
                            ...prev,
                            seo: { ...prev.seo, ogImage: e.target.value },
                          }));
                        }}
                        placeholder="https://i.ibb.co/..."
                      />
                      <label className="bg-secondary text-secondary-foreground hover:bg-secondary/80 inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors">
                        <Upload className="size-3.5" />
                        {uploadingTarget === "og" ? "Uploading..." : "Upload"}
                        <input
                          type="file"
                          className="hidden"
                          accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                          disabled={uploadingTarget !== null}
                          onChange={(e) => {
                            clearFieldError("seo.ogImage");
                            void uploadToImgBB("og", e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                    {fieldError("seo.ogImage") && (
                      <span className="text-destructive text-xs font-medium">
                        {fieldError("seo.ogImage")}
                      </span>
                    )}
                  </Field>
                </div>
                <Field
                  label="Meta Description"
                  hint={`${form.seo.metaDescription.trim().length}/500 characters. Defaults to excerpt if empty.`}
                >
                  <TextArea
                    value={form.seo.metaDescription}
                    onChange={(e) => {
                      clearFieldError("seo.metaDescription");
                      setForm((prev) => ({
                        ...prev,
                        seo: { ...prev.seo, metaDescription: e.target.value },
                      }));
                    }}
                  />
                  {fieldError("seo.metaDescription") && (
                    <span className="text-destructive text-xs font-medium">
                      {fieldError("seo.metaDescription")}
                    </span>
                  )}
                </Field>
                <TagListInput
                  label="SEO Keywords"
                  values={form.seo.metaKeywords}
                  onChange={(metaKeywords) => {
                    clearFieldError("seo.metaKeywords");
                    setForm((prev) => ({
                      ...prev,
                      seo: { ...prev.seo, metaKeywords },
                    }));
                  }}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Canonical URL Override"
                    hint="Leave empty to use /blog/<slug>."
                  >
                    <TextInput
                      value={form.seo.canonicalUrl}
                      onChange={(e) => {
                        clearFieldError("seo.canonicalUrl");
                        setForm((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, canonicalUrl: e.target.value },
                        }));
                      }}
                    />
                    {fieldError("seo.canonicalUrl") && (
                      <span className="text-destructive text-xs font-medium">
                        {fieldError("seo.canonicalUrl")}
                      </span>
                    )}
                  </Field>
                  <label className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={form.seo.noIndex}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, noIndex: e.target.checked },
                        }))
                      }
                      className="size-4 accent-sky-500"
                    />
                    Hide from search engines (noindex)
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                  className="h-10 rounded-xl px-4"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-xl px-5"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Publish"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <p className="text-muted-foreground text-sm">Loading blog posts...</p>
      ) : records.length === 0 ? (
        <Card className="rounded-2xl border border-dashed p-10 text-center ring-0">
          <p className="text-muted-foreground text-sm">
            No blog posts yet. Run <code>npm run seed</code> or click{" "}
            <strong>New Article</strong> above.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {records.map((record) => (
            <Card key={record._id} className="rounded-2xl border p-5 ring-0">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold">{record.title}</h3>
                    {record.published ? (
                      <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        Published
                      </Badge>
                    ) : (
                      <Badge variant="outline">Draft</Badge>
                    )}
                    {record.featured && (
                      <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400">
                        <Sparkles className="size-3" />
                        Featured
                      </Badge>
                    )}
                    {record.showOnHome && (
                      <Badge variant="secondary">
                        <Home className="size-3" />
                        Home
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground font-mono text-xs">
                    /blog/{record.slug} · {record.category} · {record.readTime}
                  </p>
                  <p className="text-muted-foreground line-clamp-2 text-sm">
                    {record.excerpt}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {record.published && (
                    <Link
                      href={`/blog/${record.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:bg-muted inline-flex size-9 items-center justify-center rounded-lg transition-colors"
                      title="Open live article"
                    >
                      <ExternalLink className="size-4" />
                    </Link>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => startEdit(record)}
                    aria-label={`Edit ${record.title}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(record._id, record.title)}
                    aria-label={`Delete ${record.title}`}
                    className="hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Eye className="size-3.5" />
                <span>
                  SEO: {record.seo?.metaTitle ? "Custom title" : "Auto title"} ·{" "}
                  {record.seo?.noIndex ? "noindex" : "index"}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
