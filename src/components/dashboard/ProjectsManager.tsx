"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  FolderKanban,
  Home,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { StatusBanner } from "@/components/dashboard/FormControls";

type ProjectStatus = "Completed" | "In Progress" | "Archived";

interface ProjectSeoForm {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
}

interface ProjectRecord {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  coverImage: string;
  gallery: string[];
  category: string;
  status: ProjectStatus;
  role: string;
  duration: string;
  techStack: string[];
  features: string[];
  liveUrl: string;
  repoUrl: string;
  published: boolean;
  featured: boolean;
  showOnHome: boolean;
  order: number;
  seo: ProjectSeoForm;
}

const EMPTY_FORM = {
  title: "",
  slug: "",
  summary: "",
  description: "",
  coverImage: "",
  gallery: [] as string[],
  category: "Full-Stack",
  status: "Completed" as ProjectStatus,
  role: "",
  duration: "",
  techStack: [] as string[],
  features: [] as string[],
  liveUrl: "",
  repoUrl: "",
  published: true,
  featured: false,
  showOnHome: true,
  order: 0,
  seo: {
    metaTitle: "",
    metaDescription: "",
    metaKeywords: [] as string[],
    ogImage: "",
    canonicalUrl: "",
    noIndex: false,
  },
};

export function ProjectsManager() {
  const [records, setRecords] = useState<ProjectRecord[]>([]);
  const [homeProjectLimit, setHomeProjectLimit] = useState<number>(3);
  const [savingLimit, setSavingLimit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<
    "cover" | "gallery" | "og" | null
  >(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [techDraft, setTechDraft] = useState("");
  const [featureDraft, setFeatureDraft] = useState("");
  const [galleryUrlDraft, setGalleryUrlDraft] = useState("");
  const [keywordDraft, setKeywordDraft] = useState("");
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function refreshProjects() {
    const res = await fetch("/api/projects?all=true", { cache: "no-store" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to load projects");
    }
    setRecords(json.data);
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [projRes, settingsRes] = await Promise.all([
          fetch("/api/projects?all=true", { cache: "no-store" }),
          fetch("/api/settings", { cache: "no-store" }),
        ]);
        const [projJson, settingsJson] = await Promise.all([
          projRes.json(),
          settingsRes.json(),
        ]);

        if (!projRes.ok || !projJson.success) {
          throw new Error(projJson.error || "Failed to load projects");
        }
        if (active) {
          setRecords(projJson.data);
          if (
            settingsRes.ok &&
            settingsJson.success &&
            typeof settingsJson.data?.homeProjectLimit === "number"
          ) {
            setHomeProjectLimit(settingsJson.data.homeProjectLimit);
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

  function clearError(field: string) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function errorFor(field: string): string | null {
    return fieldErrors[field]?.[0] ?? null;
  }

  async function saveHomeLimit() {
    setSavingLimit(true);
    setStatus(null);
    try {
      const safeLimit = Math.max(0, Math.min(12, Math.floor(homeProjectLimit)));
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ homeProjectLimit: safeLimit }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to update homepage limit");
      }
      setHomeProjectLimit(safeLimit);
      setStatus({
        type: "success",
        message: `Homepage will now show up to ${safeLimit} project(s).`,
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

  function openCreate() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      order: records.length + 1,
      gallery: [],
      techStack: [],
      features: [],
      seo: { ...EMPTY_FORM.seo, metaKeywords: [] },
    });
    setTechDraft("");
    setFeatureDraft("");
    setGalleryUrlDraft("");
    setKeywordDraft("");
    setFieldErrors({});
    setStatus(null);
    setDialogOpen(true);
  }

  function openEdit(record: ProjectRecord) {
    setEditingId(record._id);
    setForm({
      title: record.title,
      slug: record.slug,
      summary: record.summary,
      description: record.description,
      coverImage: record.coverImage || "",
      gallery: [...(record.gallery || [])],
      category: record.category || "Full-Stack",
      status: record.status || "Completed",
      role: record.role || "",
      duration: record.duration || "",
      techStack: [...(record.techStack || [])],
      features: [...(record.features || [])],
      liveUrl: record.liveUrl || "",
      repoUrl: record.repoUrl || "",
      published: Boolean(record.published),
      featured: Boolean(record.featured),
      showOnHome: record.showOnHome !== false,
      order: record.order ?? 0,
      seo: {
        metaTitle: record.seo?.metaTitle || "",
        metaDescription: record.seo?.metaDescription || "",
        metaKeywords: [...(record.seo?.metaKeywords || [])],
        ogImage: record.seo?.ogImage || "",
        canonicalUrl: record.seo?.canonicalUrl || "",
        noIndex: Boolean(record.seo?.noIndex),
      },
    });
    setTechDraft("");
    setFeatureDraft("");
    setGalleryUrlDraft("");
    setKeywordDraft("");
    setFieldErrors({});
    setStatus(null);
    setDialogOpen(true);
  }

  async function uploadSingle(target: "cover" | "og", file: File | undefined) {
    if (!file) return;
    setUploadingTarget(target);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload/imgbb", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data?.url) {
        throw new Error(json.error || "ImgBB upload failed");
      }
      const url = json.data.url as string;
      if (target === "cover") {
        clearError("coverImage");
        setForm((prev) => ({ ...prev, coverImage: url }));
      } else {
        clearError("seo.ogImage");
        setForm((prev) => ({ ...prev, seo: { ...prev.seo, ogImage: url } }));
      }
      setStatus({ type: "success", message: "Image uploaded to ImgBB." });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      setUploadingTarget(null);
    }
  }

  async function uploadGallery(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingTarget("gallery");
    setStatus(null);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload/imgbb", {
          method: "POST",
          body: fd,
        });
        const json = await res.json();
        if (!res.ok || !json.success || !json.data?.url) {
          throw new Error(json.error || `Failed to upload ${file.name}`);
        }
        urls.push(json.data.url as string);
      }
      setForm((prev) => ({ ...prev, gallery: [...prev.gallery, ...urls] }));
      clearError("gallery");
      setStatus({
        type: "success",
        message: `Uploaded ${urls.length} screenshot(s) to ImgBB.`,
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      setUploadingTarget(null);
    }
  }

  function moveGallery(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= form.gallery.length) return;
    setForm((prev) => {
      const next = [...prev.gallery];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, gallery: next };
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    setFieldErrors({});

    try {
      const url = editingId ? `/api/projects/${editingId}` : "/api/projects";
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
        throw new Error(json.error || "Failed to save project");
      }

      setDialogOpen(false);
      setEditingId(null);
      setStatus({
        type: "success",
        message: editingId ? "Project updated." : "Project created.",
      });
      await refreshProjects();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setStatus(null);
    try {
      const res = await fetch(`/api/projects/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Delete failed");
      }
      setRecords((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setStatus({
        type: "success",
        message: `Deleted "${deleteTarget.title}".`,
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Delete failed",
      });
    } finally {
      setDeleteTarget(null);
    }
  }

  const publishedHomeCount = records.filter(
    (r) => r.published && r.showOnHome
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Projects</h2>
          <p className="text-muted-foreground text-sm">
            Manage portfolio projects with galleries &amp; SEO. Public list
            lives at{" "}
            <Link
              href="/projects"
              target="_blank"
              className="text-sky-600 underline dark:text-sky-400"
            >
              /projects
            </Link>
            .
          </p>
        </div>
        <Button onClick={openCreate} size="lg" className="gap-1.5 rounded-xl px-4">
          <Plus className="size-4" />
          New Project
        </Button>
      </div>

      {/* Homepage Project Limit */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-1">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Home className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Homepage Project Count</p>
              <p className="text-muted-foreground text-xs">
                {publishedHomeCount} published project(s) eligible for homepage
                (set 0 to hide section).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              max={12}
              value={homeProjectLimit}
              onChange={(e) =>
                setHomeProjectLimit(
                  Math.max(0, Math.min(12, Number(e.target.value) || 0))
                )
              }
              className="w-20"
              aria-label="Homepage project limit"
            />
            <Button
              type="button"
              variant="outline"
              disabled={savingLimit}
              onClick={saveHomeLimit}
            >
              {savingLimit ? "Saving..." : "Update Limit"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {status && !dialogOpen && (
        <StatusBanner
          type={status.type}
          message={status.message}
          onClose={() => setStatus(null)}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderKanban className="size-4.5 text-sky-500" />
            All Projects ({records.length})
          </CardTitle>
          <CardDescription>
            Featured projects appear first, sorted by display order.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground py-6 text-sm">
              Loading projects...
            </p>
          ) : records.length === 0 ? (
            <div className="text-muted-foreground flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-12 text-center">
              <FolderKanban className="size-8 text-sky-500/70" />
              <div>
                <p className="text-foreground text-sm font-semibold">
                  No projects yet
                </p>
                <p className="text-xs">
                  Add your first project to showcase on the homepage and
                  /projects.
                </p>
              </div>
              <Button onClick={openCreate} variant="outline" size="sm">
                <Plus className="size-4" />
                Add First Project
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Category &amp; Status</TableHead>
                  <TableHead>Visibility</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="bg-muted size-11 shrink-0 overflow-hidden rounded-lg border">
                          {record.coverImage ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={record.coverImage}
                              alt={record.title}
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center">
                              <FolderKanban className="text-muted-foreground size-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-semibold">
                            {record.title}
                          </div>
                          <div className="text-muted-foreground truncate font-mono text-xs">
                            /projects/{record.slug}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary">{record.category}</Badge>
                        <Badge variant="outline">{record.status}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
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
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {record.published && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            render={
                              <a
                                href={`/projects/${record.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              />
                            }
                            aria-label={`View ${record.title}`}
                          >
                            <ExternalLink className="size-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEdit(record)}
                          aria-label={`Edit ${record.title}`}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeleteTarget(record)}
                          className="hover:text-destructive"
                          aria-label={`Delete ${record.title}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Project" : "Create Project"}
            </DialogTitle>
            <DialogDescription>
              Add project details, screenshots via ImgBB, links, and SEO
              metadata.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6 pt-2">
            {status && dialogOpen && (
              <StatusBanner
                type={status.type}
                message={status.message}
                onClose={() => setStatus(null)}
              />
            )}

            {Object.keys(fieldErrors).length > 0 && (
              <div className="border-destructive/40 bg-destructive/10 text-destructive rounded-xl border p-3.5 text-xs">
                <p className="font-semibold">Please fix these fields:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {Object.entries(fieldErrors).map(([k, msgs]) => (
                    <li key={k}>
                      <strong className="capitalize">
                        {k.replace(/\./g, " ")}:
                      </strong>{" "}
                      {msgs.join(", ")}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Basic Info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="proj-title">Project Title *</Label>
                <Input
                  id="proj-title"
                  required
                  value={form.title}
                  onChange={(e) => {
                    clearError("title");
                    setForm((p) => ({ ...p, title: e.target.value }));
                  }}
                  placeholder="Enter project title..."
                />
                {errorFor("title") && (
                  <p className="text-destructive text-xs">
                    {errorFor("title")}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-slug">URL Slug (optional)</Label>
                <Input
                  id="proj-slug"
                  value={form.slug}
                  onChange={(e) => {
                    clearError("slug");
                    setForm((p) => ({ ...p, slug: e.target.value }));
                  }}
                  placeholder="Enter custom slug..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-category">Category *</Label>
                <Input
                  id="proj-category"
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, category: e.target.value }))
                  }
                  placeholder="Enter category..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-status">Status</Label>
                <select
                  id="proj-status"
                  value={form.status}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      status: e.target.value as ProjectStatus,
                    }))
                  }
                  className="border-input bg-background h-8 w-full rounded-lg border px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="Completed">Completed</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-order">Display Order</Label>
                <Input
                  id="proj-order"
                  type="number"
                  min={0}
                  value={form.order}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      order: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-role">Your Role</Label>
                <Input
                  id="proj-role"
                  value={form.role}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, role: e.target.value }))
                  }
                  placeholder="Enter role..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-duration">Timeline / Duration</Label>
                <Input
                  id="proj-duration"
                  value={form.duration}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, duration: e.target.value }))
                  }
                  placeholder="Enter duration..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-live">Live Demo URL</Label>
                <Input
                  id="proj-live"
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) => {
                    clearError("liveUrl");
                    setForm((p) => ({ ...p, liveUrl: e.target.value }));
                  }}
                  placeholder="Enter live URL..."
                />
                {errorFor("liveUrl") && (
                  <p className="text-destructive text-xs">
                    {errorFor("liveUrl")}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-repo">GitHub Repository URL</Label>
                <Input
                  id="proj-repo"
                  type="url"
                  value={form.repoUrl}
                  onChange={(e) => {
                    clearError("repoUrl");
                    setForm((p) => ({ ...p, repoUrl: e.target.value }));
                  }}
                  placeholder="Enter repository URL..."
                />
                {errorFor("repoUrl") && (
                  <p className="text-destructive text-xs">
                    {errorFor("repoUrl")}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-summary">
                Short Summary *{" "}
                <span className="text-muted-foreground font-normal">
                  ({form.summary.trim().length}/400, min 10)
                </span>
              </Label>
              <Textarea
                id="proj-summary"
                rows={2}
                required
                value={form.summary}
                onChange={(e) => {
                  clearError("summary");
                  setForm((p) => ({ ...p, summary: e.target.value }));
                }}
                placeholder="Enter short project summary..."
              />
              {errorFor("summary") && (
                <p className="text-destructive text-xs">
                  {errorFor("summary")}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-desc">
                Full Case Study / Description (Markdown) *{" "}
                <span className="text-muted-foreground font-normal">
                  ({form.description.trim().length} chars, min 20)
                </span>
              </Label>
              <Textarea
                id="proj-desc"
                rows={7}
                required
                className="font-mono text-xs"
                value={form.description}
                onChange={(e) => {
                  clearError("description");
                  setForm((p) => ({ ...p, description: e.target.value }));
                }}
                placeholder="Write project problem, solution, and architecture..."
              />
              {errorFor("description") && (
                <p className="text-destructive text-xs">
                  {errorFor("description")}
                </p>
              )}
            </div>

            <Separator />

            {/* Cover & Gallery */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="proj-cover">Cover Image (ImgBB Upload or URL)</Label>
                <div className="flex gap-2">
                  <Input
                    id="proj-cover"
                    value={form.coverImage}
                    onChange={(e) => {
                      clearError("coverImage");
                      setForm((p) => ({ ...p, coverImage: e.target.value }));
                    }}
                    placeholder="Enter cover image URL or upload..."
                  />
                  <label className="hover:bg-muted inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium">
                    {uploadingTarget === "cover" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {uploadingTarget === "cover" ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                      disabled={uploadingTarget !== null}
                      onChange={(e) => {
                        void uploadSingle("cover", e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                {form.coverImage && (
                  <div className="mt-2 overflow-hidden rounded-xl border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.coverImage}
                      alt="Cover preview"
                      className="h-32 w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label>Screenshots Gallery ({form.gallery.length})</Label>
                  <label className="hover:bg-muted inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium">
                    {uploadingTarget === "gallery" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {uploadingTarget === "gallery"
                      ? "Uploading..."
                      : "Upload Multiple"}
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                      disabled={uploadingTarget !== null}
                      onChange={(e) => {
                        void uploadGallery(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <div className="flex gap-2">
                  <Input
                    value={galleryUrlDraft}
                    onChange={(e) => setGalleryUrlDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = galleryUrlDraft.trim();
                        if (val) {
                          setForm((p) => ({
                            ...p,
                            gallery: [...p.gallery, val],
                          }));
                          setGalleryUrlDraft("");
                        }
                      }
                    }}
                    placeholder="Enter screenshot URL..."
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const val = galleryUrlDraft.trim();
                      if (!val) return;
                      setForm((p) => ({
                        ...p,
                        gallery: [...p.gallery, val],
                      }));
                      setGalleryUrlDraft("");
                    }}
                  >
                    <ImagePlus className="size-3.5" />
                    Add
                  </Button>
                </div>
                {form.gallery.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {form.gallery.map((src, idx) => (
                      <div
                        key={`${src}-${idx}`}
                        className="bg-muted/30 overflow-hidden rounded-xl border"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`Screenshot ${idx + 1}`}
                          className="h-20 w-full object-cover"
                        />
                        <div className="flex items-center justify-between p-1.5">
                          <div className="flex gap-0.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              disabled={idx === 0}
                              onClick={() => moveGallery(idx, -1)}
                              aria-label="Move left"
                            >
                              <ArrowUp className="size-3" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              disabled={idx === form.gallery.length - 1}
                              onClick={() => moveGallery(idx, 1)}
                              aria-label="Move right"
                            >
                              <ArrowDown className="size-3" />
                            </Button>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            className="hover:text-destructive"
                            onClick={() =>
                              setForm((p) => ({
                                ...p,
                                gallery: p.gallery.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Remove screenshot"
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Tech Stack & Key Features */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Tech Stack</Label>
                <div className="flex gap-2">
                  <Input
                    value={techDraft}
                    onChange={(e) => setTechDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = techDraft.trim();
                        if (val && !form.techStack.includes(val)) {
                          setForm((p) => ({
                            ...p,
                            techStack: [...p.techStack, val],
                          }));
                        }
                        setTechDraft("");
                      }
                    }}
                    placeholder="Add technology..."
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const val = techDraft.trim();
                      if (val && !form.techStack.includes(val)) {
                        setForm((p) => ({
                          ...p,
                          techStack: [...p.techStack, val],
                        }));
                      }
                      setTechDraft("");
                    }}
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.techStack.map((tech, idx) => (
                    <Badge key={`${tech}-${idx}`} variant="secondary" className="gap-1">
                      {tech}
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            techStack: p.techStack.filter((_, i) => i !== idx),
                          }))
                        }
                        className="hover:text-destructive cursor-pointer"
                        aria-label={`Remove ${tech}`}
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Key Features</Label>
                <div className="flex gap-2">
                  <Input
                    value={featureDraft}
                    onChange={(e) => setFeatureDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = featureDraft.trim();
                        if (val) {
                          setForm((p) => ({
                            ...p,
                            features: [...p.features, val],
                          }));
                          setFeatureDraft("");
                        }
                      }
                    }}
                    placeholder="Add feature..."
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const val = featureDraft.trim();
                      if (!val) return;
                      setForm((p) => ({
                        ...p,
                        features: [...p.features, val],
                      }));
                      setFeatureDraft("");
                    }}
                  >
                    Add
                  </Button>
                </div>
                {form.features.length > 0 && (
                  <ul className="space-y-1.5">
                    {form.features.map((feat, idx) => (
                      <li
                        key={idx}
                        className="bg-muted/40 flex items-start justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
                      >
                        <span>{feat}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              features: p.features.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-muted-foreground hover:text-destructive cursor-pointer"
                          aria-label="Remove feature"
                        >
                          <X className="size-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Visibility Switches */}
            <div className="bg-muted/30 flex flex-wrap gap-6 rounded-xl border p-4">
              <div className="flex items-center gap-2.5">
                <Switch
                  id="proj-pub"
                  checked={form.published}
                  onCheckedChange={(v) =>
                    setForm((p) => ({ ...p, published: Boolean(v) }))
                  }
                />
                <Label htmlFor="proj-pub" className="cursor-pointer">
                  Published
                </Label>
              </div>
              <div className="flex items-center gap-2.5">
                <Switch
                  id="proj-home"
                  checked={form.showOnHome}
                  onCheckedChange={(v) =>
                    setForm((p) => ({ ...p, showOnHome: Boolean(v) }))
                  }
                />
                <Label htmlFor="proj-home" className="cursor-pointer">
                  Show on Homepage
                </Label>
              </div>
              <div className="flex items-center gap-2.5">
                <Switch
                  id="proj-feat"
                  checked={form.featured}
                  onCheckedChange={(v) =>
                    setForm((p) => ({ ...p, featured: Boolean(v) }))
                  }
                />
                <Label htmlFor="proj-feat" className="cursor-pointer">
                  Featured
                </Label>
              </div>
            </div>

            {/* Per-Project SEO */}
            <div className="space-y-4 rounded-xl border p-4">
              <div className="flex items-center gap-2">
                <Search className="size-4 text-sky-500" />
                <h4 className="text-sm font-semibold">
                  Per-Project SEO Settings (Optional)
                </h4>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="proj-meta-title">Meta Title</Label>
                  <Input
                    id="proj-meta-title"
                    value={form.seo.metaTitle}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        seo: { ...p.seo, metaTitle: e.target.value },
                      }))
                    }
                    placeholder="Enter meta title..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="proj-og">OG Image</Label>
                  <div className="flex gap-2">
                    <Input
                      id="proj-og"
                      value={form.seo.ogImage}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          seo: { ...p.seo, ogImage: e.target.value },
                        }))
                      }
                      placeholder="Enter OG image URL..."
                    />
                    <label className="hover:bg-muted inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-xs font-medium">
                      <Upload className="size-3.5" />
                      {uploadingTarget === "og" ? "..." : "Upload"}
                      <input
                        type="file"
                        className="hidden"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                        disabled={uploadingTarget !== null}
                        onChange={(e) => {
                          void uploadSingle("og", e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-meta-desc">Meta Description</Label>
                <Textarea
                  id="proj-meta-desc"
                  rows={2}
                  value={form.seo.metaDescription}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      seo: { ...p.seo, metaDescription: e.target.value },
                    }))
                  }
                  placeholder="Enter meta description..."
                />
              </div>
              <div className="space-y-2">
                <Label>SEO Keywords</Label>
                <div className="flex gap-2">
                  <Input
                    value={keywordDraft}
                    onChange={(e) => setKeywordDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = keywordDraft.trim();
                        if (val && !form.seo.metaKeywords.includes(val)) {
                          setForm((p) => ({
                            ...p,
                            seo: {
                              ...p.seo,
                              metaKeywords: [...p.seo.metaKeywords, val],
                            },
                          }));
                        }
                        setKeywordDraft("");
                      }
                    }}
                    placeholder="Add keyword..."
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const val = keywordDraft.trim();
                      if (val && !form.seo.metaKeywords.includes(val)) {
                        setForm((p) => ({
                          ...p,
                          seo: {
                            ...p.seo,
                            metaKeywords: [...p.seo.metaKeywords, val],
                          },
                        }));
                      }
                      setKeywordDraft("");
                    }}
                  >
                    Add
                  </Button>
                </div>
                {form.seo.metaKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {form.seo.metaKeywords.map((kw, idx) => (
                      <Badge key={`${kw}-${idx}`} variant="outline" className="gap-1">
                        {kw}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              seo: {
                                ...p.seo,
                                metaKeywords: p.seo.metaKeywords.filter(
                                  (_, i) => i !== idx
                                ),
                              },
                            }))
                          }
                          className="hover:text-destructive cursor-pointer"
                        >
                          <X className="size-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="proj-canonical">Canonical URL Override</Label>
                  <Input
                    id="proj-canonical"
                    value={form.seo.canonicalUrl}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        seo: { ...p.seo, canonicalUrl: e.target.value },
                      }))
                    }
                    placeholder="Enter canonical URL..."
                  />
                </div>
                <div className="flex items-center gap-2.5 sm:pt-6">
                  <Switch
                    id="proj-noindex"
                    checked={form.seo.noIndex}
                    onCheckedChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        seo: { ...p.seo, noIndex: Boolean(v) },
                      }))
                    }
                  />
                  <Label htmlFor="proj-noindex" className="cursor-pointer">
                    Hide from search engines (noindex)
                  </Label>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || uploadingTarget !== null}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove{" "}
              <strong>{deleteTarget?.title}</strong> from your portfolio.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
