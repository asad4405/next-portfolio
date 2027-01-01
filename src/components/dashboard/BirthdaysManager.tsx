"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Cake,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Loader2,
  Music,
  Pencil,
  Plus,
  Trash2,
  Upload,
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

interface PhotoItem {
  src: string;
  caption: string;
}

interface BirthdayRecord {
  _id: string;
  recipientName: string;
  shortName: string;
  slug: string;
  birthDate: string;
  age: number | null;
  computedAge: number;
  passcode: string;
  passcodeHint: string;
  startTitle: string;
  wishPrompt: string;
  noMessages: string[];
  photos: PhotoItem[];
  letterTitle: string;
  letterParagraphs: string[];
  signOff: string;
  senderName: string;
  musicEnabled: boolean;
  musicUrl: string;
  createdAt: string | null;
}

interface BirthdayFormState {
  recipientName: string;
  shortName: string;
  slug: string;
  birthDate: string;
  age: string;
  passcode: string;
  passcodeHint: string;
  startTitle: string;
  wishPrompt: string;
  noMessages: string[];
  photos: PhotoItem[];
  letterTitle: string;
  letterParagraphs: string[];
  signOff: string;
  senderName: string;
  musicEnabled: boolean;
  musicUrl: string;
}

const DEFAULT_NO_LINES = [
  "Nope! 😝",
  "No চলবে না 🙅‍♀️",
  "আবার চেষ্টা? 😂",
  "Yes টাই চাপো 🥺",
  "পারবে না ধরতে 🏃",
];

const EMPTY_FORM: BirthdayFormState = {
  recipientName: "",
  shortName: "",
  slug: "",
  birthDate: "",
  age: "",
  passcode: "",
  passcodeHint: "Hint: your birth year 🙈",
  startTitle: "A surprise for you",
  wishPrompt: "Are you excited for what's next?",
  noMessages: [...DEFAULT_NO_LINES],
  photos: [],
  letterTitle: "A Message From My Heart",
  letterParagraphs: [""],
  signOff: "",
  senderName: "",
  musicEnabled: true,
  musicUrl: "/audio/birthday-music.mp3",
};

function calcAgePreview(birthDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!m) return "";
  const by = Number(m[1]);
  const bm = Number(m[2]);
  const bd = Number(m[3]);
  const now = new Date();
  let age = now.getFullYear() - by;
  const diff = now.getMonth() + 1 - bm;
  if (diff < 0 || (diff === 0 && now.getDate() < bd)) age -= 1;
  return String(Math.max(0, age));
}

export function BirthdaysManager() {
  const [records, setRecords] = useState<BirthdayRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BirthdayRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [form, setForm] = useState<BirthdayFormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [photoUrlDraft, setPhotoUrlDraft] = useState("");
  const [noMsgDraft, setNoMsgDraft] = useState("");
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function refreshList() {
    const res = await fetch("/api/birthdays", { cache: "no-store" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to load birthday pages");
    }
    setRecords(json.data);
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/birthdays", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load birthday pages");
        }
        if (active) setRecords(json.data);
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

  function openCreate() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      noMessages: [...DEFAULT_NO_LINES],
      photos: [],
      letterParagraphs: [""],
    });
    setPhotoUrlDraft("");
    setNoMsgDraft("");
    setFieldErrors({});
    setStatus(null);
    setDialogOpen(true);
  }

  function openEdit(record: BirthdayRecord) {
    setEditingId(record._id);
    setForm({
      recipientName: record.recipientName,
      shortName: record.shortName,
      slug: record.slug,
      birthDate: record.birthDate,
      age: record.age !== null ? String(record.age) : "",
      passcode: record.passcode,
      passcodeHint: record.passcodeHint,
      startTitle: record.startTitle,
      wishPrompt: record.wishPrompt,
      noMessages:
        record.noMessages.length > 0
          ? [...record.noMessages]
          : [...DEFAULT_NO_LINES],
      photos: record.photos.map((p) => ({ ...p })),
      letterTitle: record.letterTitle,
      letterParagraphs:
        record.letterParagraphs.length > 0 ? [...record.letterParagraphs] : [""],
      signOff: record.signOff,
      senderName: record.senderName,
      musicEnabled: record.musicEnabled,
      musicUrl: record.musicUrl,
    });
    setPhotoUrlDraft("");
    setNoMsgDraft("");
    setFieldErrors({});
    setStatus(null);
    setDialogOpen(true);
  }

  async function handleMultiPhotoUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingPhotos(true);
    setStatus(null);

    try {
      const list = Array.from(files);
      const uploaded: PhotoItem[] = [];

      for (const file of list) {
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
        uploaded.push({
          src: json.data.url as string,
          caption: "",
        });
      }

      setForm((prev) => ({
        ...prev,
        photos: [...prev.photos, ...uploaded],
      }));
      clearError("photos");
      setStatus({
        type: "success",
        message: `Uploaded ${uploaded.length} photo(s) to ImgBB.`,
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Photo upload failed",
      });
    } finally {
      setUploadingPhotos(false);
    }
  }

  function addPhotoByUrl() {
    const trimmed = photoUrlDraft.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      photos: [...prev.photos, { src: trimmed, caption: "" }],
    }));
    setPhotoUrlDraft("");
    clearError("photos");
  }

  function movePhoto(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= form.photos.length) return;
    setForm((prev) => {
      const next = [...prev.photos];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, photos: next };
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    setFieldErrors({});

    const cleanedParagraphs = form.letterParagraphs
      .map((p) => p.trim())
      .filter(Boolean);

    const payload = {
      recipientName: form.recipientName.trim(),
      shortName: form.shortName.trim() || undefined,
      slug: form.slug.trim() || undefined,
      birthDate: form.birthDate.trim(),
      age: form.age.trim() ? Number(form.age) : null,
      passcode: form.passcode.trim() || undefined,
      passcodeHint: form.passcodeHint.trim() || undefined,
      startTitle: form.startTitle.trim() || undefined,
      wishPrompt: form.wishPrompt.trim() || undefined,
      noMessages: form.noMessages.map((m) => m.trim()).filter(Boolean),
      photos: form.photos
        .map((p) => ({ src: p.src.trim(), caption: p.caption.trim() }))
        .filter((p) => p.src),
      letterTitle: form.letterTitle.trim() || undefined,
      letterParagraphs: cleanedParagraphs,
      signOff: form.signOff.trim() || undefined,
      senderName: form.senderName.trim() || undefined,
      musicEnabled: form.musicEnabled,
      musicUrl: form.musicUrl.trim() || undefined,
    };

    try {
      const url = editingId ? `/api/birthdays/${editingId}` : "/api/birthdays";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.details && typeof json.details === "object") {
          setFieldErrors(json.details as Record<string, string[]>);
        }
        throw new Error(json.error || "Failed to save birthday page");
      }

      setDialogOpen(false);
      setEditingId(null);
      setStatus({
        type: "success",
        message: editingId
          ? "Birthday page updated."
          : "Birthday page created! Click Open to preview the surprise.",
      });
      await refreshList();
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
      const res = await fetch(`/api/birthdays/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Delete failed");
      }
      setRecords((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setStatus({
        type: "success",
        message: `Deleted "${deleteTarget.recipientName}".`,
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

  async function handleCopyLink(record: BirthdayRecord) {
    const url = `${window.location.origin}/birthday/${record.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(record._id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setStatus({
        type: "error",
        message: `Could not copy automatically. Share URL: ${url}`,
      });
    }
  }

  const autoYear = form.birthDate ? form.birthDate.slice(0, 4) : "";
  const autoDDMM =
    form.birthDate.length === 10
      ? `${form.birthDate.slice(8, 10)}${form.birthDate.slice(5, 7)}`
      : "";
  const autoAge = form.birthDate ? calcAgePreview(form.birthDate) : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Birthday Surprises
          </h2>
          <p className="text-muted-foreground text-sm">
            Private unlisted surprise pages — hidden from the portfolio navbar,
            homepage, and search engines.
          </p>
        </div>
        <Button onClick={openCreate} size="lg" className="gap-1.5 rounded-xl px-4">
          <Plus className="size-4" />
          New Birthday Page
        </Button>
      </div>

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
            <Cake className="size-4.5 text-pink-500" />
            Created Birthday Pages
          </CardTitle>
          <CardDescription>
            Click <strong>Open</strong> to view the full interactive surprise
            experience or copy the private link to share.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground py-6 text-sm">
              Loading birthday pages...
            </p>
          ) : records.length === 0 ? (
            <div className="text-muted-foreground flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-12 text-center">
              <Cake className="size-8 text-pink-400" />
              <div>
                <p className="text-foreground text-sm font-semibold">
                  No birthday pages yet
                </p>
                <p className="text-xs">
                  Create one to generate a passcode-locked interactive surprise
                  page.
                </p>
              </div>
              <Button onClick={openCreate} variant="outline" size="sm">
                <Plus className="size-4" />
                Create First Page
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Birth Date</TableHead>
                  <TableHead>Passcode</TableHead>
                  <TableHead>Content</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record._id}>
                    <TableCell>
                      <div className="font-semibold">{record.recipientName}</div>
                      <div className="text-muted-foreground font-mono text-xs">
                        /birthday/{record.slug}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{record.birthDate}</div>
                      <Badge variant="secondary" className="mt-1">
                        Age {record.computedAge}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <code className="bg-muted rounded-md border px-2 py-0.5 font-mono text-xs font-semibold">
                        {record.passcode}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline">
                          {record.photos.length} photo
                          {record.photos.length === 1 ? "" : "s"}
                        </Badge>
                        <Badge variant="outline">
                          {record.letterParagraphs.length} paragraph
                          {record.letterParagraphs.length === 1 ? "" : "s"}
                        </Badge>
                        {record.musicEnabled && (
                          <Badge variant="secondary">
                            <Music className="size-3" />
                            Music
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="default"
                          size="sm"
                          render={
                            <a
                              href={`/birthday/${record.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            />
                          }
                        >
                          <ExternalLink className="size-3.5" />
                          Open
                        </Button>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          onClick={() => handleCopyLink(record)}
                          title="Copy shareable link"
                          aria-label={`Copy link for ${record.recipientName}`}
                        >
                          {copiedId === record._id ? (
                            <Check className="size-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEdit(record)}
                          aria-label={`Edit ${record.recipientName}`}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeleteTarget(record)}
                          className="hover:text-destructive"
                          aria-label={`Delete ${record.recipientName}`}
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
              {editingId ? "Edit Birthday Page" : "Create Birthday Page"}
            </DialogTitle>
            <DialogDescription>
              All content is dynamic. The 4 popped balloon words (&ldquo;You are
              so special&rdquo;) stay static automatically.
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

            {/* Recipient & Passcode */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold">Recipient &amp; Unlock</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="bday-recipient">Recipient Full Name *</Label>
                  <Input
                    id="bday-recipient"
                    required
                    value={form.recipientName}
                    onChange={(e) => {
                      clearError("recipientName");
                      setForm((prev) => ({
                        ...prev,
                        recipientName: e.target.value,
                      }));
                    }}
                    placeholder="Enter full name..."
                  />
                  {errorFor("recipientName") && (
                    <p className="text-destructive text-xs">
                      {errorFor("recipientName")}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bday-short">Short Name / Nickname</Label>
                  <Input
                    id="bday-short"
                    value={form.shortName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        shortName: e.target.value,
                      }))
                    }
                    placeholder="Enter nickname..."
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bday-date">Birthday Date *</Label>
                  <Input
                    id="bday-date"
                    type="date"
                    required
                    value={form.birthDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      clearError("birthDate");
                      setForm((prev) => ({
                        ...prev,
                        birthDate: val,
                        passcode: prev.passcode || val.slice(0, 4),
                      }));
                    }}
                  />
                  {errorFor("birthDate") && (
                    <p className="text-destructive text-xs">
                      {errorFor("birthDate")}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bday-age">
                    Age on Cake{" "}
                    {autoAge && (
                      <span className="text-muted-foreground font-normal">
                        (Auto: {autoAge})
                      </span>
                    )}
                  </Label>
                  <Input
                    id="bday-age"
                    type="number"
                    min={0}
                    max={150}
                    value={form.age}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, age: e.target.value }))
                    }
                    placeholder="Enter age (optional override)..."
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bday-passcode">Unlock Passcode (digits) *</Label>
                  <div className="flex gap-2">
                    <Input
                      id="bday-passcode"
                      value={form.passcode}
                      onChange={(e) => {
                        clearError("passcode");
                        setForm((prev) => ({
                          ...prev,
                          passcode: e.target.value.replace(/\D/g, "").slice(0, 8),
                        }));
                      }}
                      placeholder="Enter 4-8 digit passcode..."
                    />
                    {autoYear && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            passcode: autoYear,
                            passcodeHint: "Hint: your birth year 🙈",
                          }))
                        }
                      >
                        Year
                      </Button>
                    )}
                    {autoDDMM && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            passcode: autoDDMM,
                            passcodeHint: "Hint: your birthday (DDMM) 🙈",
                          }))
                        }
                      >
                        DDMM
                      </Button>
                    )}
                  </div>
                  {errorFor("passcode") && (
                    <p className="text-destructive text-xs">
                      {errorFor("passcode")}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bday-hint">Wrong Passcode Hint</Label>
                  <Input
                    id="bday-hint"
                    value={form.passcodeHint}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        passcodeHint: e.target.value,
                      }))
                    }
                    placeholder="Enter passcode hint..."
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="bday-slug">
                    Unlisted Page Slug (optional)
                  </Label>
                  <Input
                    id="bday-slug"
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="Enter custom URL slug..."
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Multiple Photos (ImgBB) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold">
                    Sweet Moments Photos ({form.photos.length})
                  </h4>
                  <p className="text-muted-foreground text-xs">
                    Upload multiple photos at once via ImgBB or paste image URLs.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted">
                  {uploadingPhotos ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  {uploadingPhotos ? "Uploading..." : "Upload Multiple"}
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                    className="hidden"
                    disabled={uploadingPhotos}
                    onChange={(e) => {
                      void handleMultiPhotoUpload(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <Input
                  value={photoUrlDraft}
                  onChange={(e) => setPhotoUrlDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addPhotoByUrl();
                    }
                  }}
                  placeholder="Enter image URL..."
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addPhotoByUrl}
                >
                  <ImagePlus className="size-4" />
                  Add URL
                </Button>
              </div>

              {form.photos.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {form.photos.map((photo, idx) => (
                    <div
                      key={`${photo.src}-${idx}`}
                      className="bg-muted/30 flex items-start gap-3 rounded-xl border p-2.5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.src}
                        alt={photo.caption || `Photo ${idx + 1}`}
                        className="size-16 shrink-0 rounded-lg border object-cover"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <Input
                          value={photo.caption}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              photos: prev.photos.map((p, i) =>
                                i === idx ? { ...p, caption: e.target.value } : p
                              ),
                            }))
                          }
                          placeholder="Enter photo caption..."
                        />
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            disabled={idx === 0}
                            onClick={() => movePhoto(idx, -1)}
                            aria-label="Move photo up"
                          >
                            <ArrowUp className="size-3" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            disabled={idx === form.photos.length - 1}
                            onClick={() => movePhoto(idx, 1)}
                            aria-label="Move photo down"
                          >
                            <ArrowDown className="size-3" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            className="hover:text-destructive ml-auto"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                photos: prev.photos.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Remove photo"
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            {/* Letter & Messages */}
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="bday-start">Start Screen Heading</Label>
                  <Input
                    id="bday-start"
                    value={form.startTitle}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        startTitle: e.target.value,
                      }))
                    }
                    placeholder="Enter start title..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bday-prompt">Wish Question</Label>
                  <Input
                    id="bday-prompt"
                    value={form.wishPrompt}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        wishPrompt: e.target.value,
                      }))
                    }
                    placeholder="Enter question..."
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="bday-letter-title">Letter Screen Title</Label>
                  <Input
                    id="bday-letter-title"
                    value={form.letterTitle}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        letterTitle: e.target.value,
                      }))
                    }
                    placeholder="Enter letter heading..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Letter Paragraphs (typed one by one) *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        letterParagraphs: [...prev.letterParagraphs, ""],
                      }))
                    }
                  >
                    <Plus className="size-3" />
                    Add Paragraph
                  </Button>
                </div>
                {form.letterParagraphs.map((para, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <Textarea
                      rows={3}
                      value={para}
                      onChange={(e) => {
                        clearError("letterParagraphs");
                        setForm((prev) => ({
                          ...prev,
                          letterParagraphs: prev.letterParagraphs.map((p, i) =>
                            i === idx ? e.target.value : p
                          ),
                        }));
                      }}
                      placeholder={`Enter paragraph ${idx + 1}...`}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={form.letterParagraphs.length <= 1}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          letterParagraphs: prev.letterParagraphs.filter(
                            (_, i) => i !== idx
                          ),
                        }))
                      }
                      className="hover:text-destructive mt-1"
                      aria-label="Remove paragraph"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))}
                {errorFor("letterParagraphs") && (
                  <p className="text-destructive text-xs">
                    {errorFor("letterParagraphs")}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="bday-signoff">Sign-off Line</Label>
                  <Input
                    id="bday-signoff"
                    value={form.signOff}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, signOff: e.target.value }))
                    }
                    placeholder="Enter closing line..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bday-sender">Sender Name</Label>
                  <Input
                    id="bday-sender"
                    value={form.senderName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        senderName: e.target.value,
                      }))
                    }
                    placeholder="Enter your name..."
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Playful "No" button messages & Music */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>&ldquo;No&rdquo; Button Dodge Messages</Label>
                <div className="flex gap-2">
                  <Input
                    value={noMsgDraft}
                    onChange={(e) => setNoMsgDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const trimmed = noMsgDraft.trim();
                        if (trimmed) {
                          setForm((prev) => ({
                            ...prev,
                            noMessages: [...prev.noMessages, trimmed],
                          }));
                          setNoMsgDraft("");
                        }
                      }
                    }}
                    placeholder="Enter playful message..."
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const trimmed = noMsgDraft.trim();
                      if (!trimmed) return;
                      setForm((prev) => ({
                        ...prev,
                        noMessages: [...prev.noMessages, trimmed],
                      }));
                      setNoMsgDraft("");
                    }}
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.noMessages.map((msg, idx) => (
                    <Badge key={`${msg}-${idx}`} variant="secondary" className="gap-1">
                      {msg}
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            noMessages: prev.noMessages.filter((_, i) => i !== idx),
                          }))
                        }
                        className="hover:text-destructive ml-0.5 cursor-pointer"
                        aria-label={`Remove ${msg}`}
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="bg-muted/30 flex flex-wrap items-center justify-between gap-4 rounded-xl border p-3.5">
                <div className="flex items-center gap-3">
                  <Switch
                    id="bday-music"
                    checked={form.musicEnabled}
                    onCheckedChange={(checked) =>
                      setForm((prev) => ({
                        ...prev,
                        musicEnabled: Boolean(checked),
                      }))
                    }
                  />
                  <Label htmlFor="bday-music" className="cursor-pointer">
                    Enable background music
                  </Label>
                </div>
                {form.musicEnabled && (
                  <Input
                    value={form.musicUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, musicUrl: e.target.value }))
                    }
                    placeholder="Enter MP3 URL..."
                    className="sm:w-72"
                  />
                )}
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
              <Button type="submit" disabled={saving || uploadingPhotos}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Page"}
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
            <AlertDialogTitle>Delete birthday page?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the surprise page for{" "}
              <strong>{deleteTarget?.recipientName}</strong> and its shareable
              link will stop working.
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
