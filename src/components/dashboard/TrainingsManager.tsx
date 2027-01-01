"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Award, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  StatusBanner,
  TagListInput,
  TextInput,
} from "@/components/dashboard/FormControls";

interface TrainingRecord {
  _id: string;
  title: string;
  institution: string;
  topic: string;
  skills: string[];
  badgeColor?: string;
  order: number;
}

const BADGE_PRESETS = [
  {
    label: "Sky / Indigo",
    value:
      "from-sky-500/10 to-indigo-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  },
  {
    label: "Rose / Orange",
    value:
      "from-rose-500/10 to-orange-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  {
    label: "Emerald / Teal",
    value:
      "from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  {
    label: "Indigo / Fuchsia",
    value:
      "from-indigo-500/10 to-fuchsia-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
  },
];

const EMPTY_FORM = {
  title: "",
  institution: "",
  topic: "",
  skills: [] as string[],
  badgeColor: BADGE_PRESETS[0].value,
  order: 0,
};

export function TrainingsManager() {
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function loadTrainings() {
    setLoading(true);
    try {
      const res = await fetch("/api/trainings", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load trainings");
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
        const res = await fetch("/api/trainings", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load trainings");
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

  function startEdit(record: TrainingRecord) {
    setEditingId(record._id);
    setForm({
      title: record.title,
      institution: record.institution,
      topic: record.topic,
      skills: record.skills || [],
      badgeColor: record.badgeColor || BADGE_PRESETS[0].value,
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
      const url = editingId ? `/api/trainings/${editingId}` : "/api/trainings";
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
        message: editingId ? "Training updated." : "Training created.",
      });
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadTrainings();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete training "${title}"?`)) return;
    setStatus(null);
    try {
      const res = await fetch(`/api/trainings/${id}`, { method: "DELETE" });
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Trainings</h2>
          <p className="text-muted-foreground text-sm">
            Manage professional courses and certifications shown on the
            homepage.
          </p>
        </div>
        <Button onClick={startCreate} className="h-10 rounded-xl px-4">
          <Plus className="size-4" />
          Add Training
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
              {editingId ? "Edit Training" : "New Training"}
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
                <Field label="Title">
                  <TextInput
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="PHP & Laravel Web Development"
                  />
                </Field>
                <Field label="Institution">
                  <TextInput
                    required
                    value={form.institution}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        institution: e.target.value,
                      }))
                    }
                    placeholder="Creative IT Institute"
                  />
                </Field>
                <Field label="Topic">
                  <TextInput
                    required
                    value={form.topic}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, topic: e.target.value }))
                    }
                    placeholder="Professional Backend & Full-Stack Development"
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

              <div className="flex flex-wrap gap-2">
                {BADGE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, badgeColor: preset.value }))
                    }
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      form.badgeColor === preset.value
                        ? "border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400"
                        : "hover:bg-muted"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <TagListInput
                label="Covered Skills / Modules"
                values={form.skills}
                onChange={(skills) => setForm((prev) => ({ ...prev, skills }))}
                placeholder="e.g. RESTful APIs, OOP, MySQL"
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
        <p className="text-muted-foreground text-sm">Loading trainings...</p>
      ) : records.length === 0 ? (
        <Card className="rounded-2xl border border-dashed p-10 text-center ring-0">
          <p className="text-muted-foreground text-sm">
            No trainings yet. Run <code>npm run seed</code> or add one above.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {records.map((record) => (
            <Card key={record._id} className="rounded-2xl border p-5 ring-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Award className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-bold">{record.title}</h3>
                    <p className="text-muted-foreground text-xs font-medium">
                      {record.institution}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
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
              <p className="mt-2 text-sm text-sky-600 dark:text-sky-400">
                {record.topic}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {record.skills.map((skill) => (
                  <span
                    key={skill}
                    className="bg-muted rounded-lg border px-2.5 py-0.5 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
