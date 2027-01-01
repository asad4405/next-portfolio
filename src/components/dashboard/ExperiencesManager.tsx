"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Building2, Calendar, Pencil, Plus, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  StatusBanner,
  StringLinesInput,
  TagListInput,
  TextArea,
  TextInput,
} from "@/components/dashboard/FormControls";

interface ExperienceRecord {
  _id: string;
  role: string;
  company: string;
  location?: string;
  period: string;
  status?: string;
  current: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
  order: number;
}

const EMPTY_FORM = {
  role: "",
  company: "",
  location: "Bangladesh",
  period: "",
  status: "",
  current: false,
  description: "",
  responsibilities: [] as string[],
  technologies: [] as string[],
  order: 0,
};

export function ExperiencesManager() {
  const [records, setRecords] = useState<ExperienceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function loadExperiences() {
    setLoading(true);
    try {
      const res = await fetch("/api/experiences", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load experiences");
      }
      setRecords(json.data);
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to load data",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/experiences", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load experiences");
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

  function startCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: records.length + 1 });
    setShowForm(true);
    setStatus(null);
  }

  function startEdit(record: ExperienceRecord) {
    setEditingId(record._id);
    setForm({
      role: record.role,
      company: record.company,
      location: record.location || "",
      period: record.period,
      status: record.status || "",
      current: Boolean(record.current),
      description: record.description,
      responsibilities: record.responsibilities || [],
      technologies: record.technologies || [],
      order: record.order ?? 0,
    });
    setShowForm(true);
    setStatus(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const url = editingId
        ? `/api/experiences/${editingId}`
        : "/api/experiences";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Save failed");
      }
      setStatus({
        type: "success",
        message: editingId ? "Experience updated." : "Experience created.",
      });
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadExperiences();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, role: string) {
    if (!window.confirm(`Delete experience "${role}"?`)) return;
    setStatus(null);
    try {
      const res = await fetch(`/api/experiences/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Delete failed");
      }
      setRecords((prev) => prev.filter((item) => item._id !== id));
      setStatus({ type: "success", message: `Deleted "${role}".` });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Delete failed",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Experiences</h2>
          <p className="text-muted-foreground text-sm">
            Manage work history and internships shown on the homepage.
          </p>
        </div>
        <Button onClick={startCreate} className="h-10 rounded-xl px-4">
          <Plus className="size-4" />
          Add Experience
        </Button>
      </div>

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
              {editingId ? "Edit Experience" : "New Experience"}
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Role">
                  <TextInput
                    required
                    value={form.role}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, role: e.target.value }))
                    }
                    placeholder="Junior Software Developer"
                  />
                </Field>
                <Field label="Company">
                  <TextInput
                    required
                    value={form.company}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, company: e.target.value }))
                    }
                    placeholder="Danpite Tech Company"
                  />
                </Field>
                <Field label="Period">
                  <TextInput
                    required
                    value={form.period}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, period: e.target.value }))
                    }
                    placeholder="2025 – Present"
                  />
                </Field>
                <Field label="Location">
                  <TextInput
                    value={form.location}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                    placeholder="Bangladesh"
                  />
                </Field>
                <Field label="Status Badge">
                  <TextInput
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                    placeholder="Currently Working / Completed"
                  />
                </Field>
                <Field label="Display Order">
                  <TextInput
                    type="number"
                    min={0}
                    value={form.order}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        order: Number(e.target.value) || 0,
                      }))
                    }
                  />
                </Field>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.current}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, current: e.target.checked }))
                  }
                  className="size-4 accent-sky-500"
                />
                Currently working here
              </label>

              <Field label="Description">
                <TextArea
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Summary of your role and impact..."
                />
              </Field>

              <StringLinesInput
                label="Responsibilities"
                values={form.responsibilities}
                onChange={(responsibilities) =>
                  setForm((prev) => ({ ...prev, responsibilities }))
                }
              />

              <TagListInput
                label="Technologies"
                values={form.technologies}
                onChange={(technologies) =>
                  setForm((prev) => ({ ...prev, technologies }))
                }
                placeholder="e.g. PHP, Laravel, MySQL"
              />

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
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <p className="text-muted-foreground text-sm">Loading experiences...</p>
      ) : records.length === 0 ? (
        <Card className="rounded-2xl border border-dashed p-10 text-center ring-0">
          <p className="text-muted-foreground text-sm">
            No experiences yet. Run <code>npm run seed</code> or add one above.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {records.map((record) => (
            <Card key={record._id} className="rounded-2xl border p-5 ring-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold">{record.role}</h3>
                    {record.current && (
                      <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        {record.status || "Current"}
                      </Badge>
                    )}
                    {!record.current && record.status && (
                      <Badge variant="outline">{record.status}</Badge>
                    )}
                  </div>
                  <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-4 text-xs font-medium">
                    <span className="flex items-center gap-1">
                      <Building2 className="size-3.5 text-sky-500" />
                      {record.company}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3.5" />
                      {record.period}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => startEdit(record)}
                    aria-label={`Edit ${record.role}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(record._id, record.role)}
                    aria-label={`Delete ${record.role}`}
                    className="hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                {record.description}
              </p>
              {record.technologies.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {record.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="bg-muted rounded-lg border px-2.5 py-0.5 font-mono text-xs"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
