"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Code2, Database, Pencil, Plus, Server, Trash2, Wrench, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  SelectInput,
  StatusBanner,
  TagListInput,
  TextInput,
} from "@/components/dashboard/FormControls";

interface StackRecord {
  _id: string;
  title: string;
  icon: string;
  glow?: string;
  tint?: string;
  items: string[];
  order: number;
}

const ICON_OPTIONS = ["Code2", "Server", "Database", "Wrench"];

const COLOR_PRESETS = [
  { label: "Sky", tint: "text-sky-500", glow: "from-sky-500/20 to-transparent" },
  { label: "Rose", tint: "text-rose-500", glow: "from-rose-500/20 to-transparent" },
  { label: "Emerald", tint: "text-emerald-500", glow: "from-emerald-500/20 to-transparent" },
  { label: "Amber", tint: "text-amber-500", glow: "from-amber-500/20 to-transparent" },
  { label: "Indigo", tint: "text-indigo-500", glow: "from-indigo-500/20 to-transparent" },
  { label: "Fuchsia", tint: "text-fuchsia-500", glow: "from-fuchsia-500/20 to-transparent" },
];

const EMPTY_FORM = {
  title: "",
  icon: "Code2",
  tint: "text-sky-500",
  glow: "from-sky-500/20 to-transparent",
  items: [] as string[],
  order: 0,
};

function renderIcon(name: string) {
  switch (name) {
    case "Server":
      return <Server className="size-4.5" />;
    case "Database":
      return <Database className="size-4.5" />;
    case "Wrench":
      return <Wrench className="size-4.5" />;
    default:
      return <Code2 className="size-4.5" />;
  }
}

export function StacksManager() {
  const [records, setRecords] = useState<StackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function loadStacks() {
    setLoading(true);
    try {
      const res = await fetch("/api/stacks", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load tech stacks");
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
        const res = await fetch("/api/stacks", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load tech stacks");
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

  function startEdit(record: StackRecord) {
    setEditingId(record._id);
    setForm({
      title: record.title,
      icon: record.icon || "Code2",
      tint: record.tint || "text-sky-500",
      glow: record.glow || "from-sky-500/20 to-transparent",
      items: record.items || [],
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
      const url = editingId ? `/api/stacks/${editingId}` : "/api/stacks";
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
        message: editingId
          ? "Stack category updated."
          : "Stack category created.",
      });
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadStacks();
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
    if (!window.confirm(`Delete "${title}" stack category?`)) return;
    setStatus(null);
    try {
      const res = await fetch(`/api/stacks/${id}`, { method: "DELETE" });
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
          <h2 className="text-2xl font-bold tracking-tight">Tech Stack</h2>
          <p className="text-muted-foreground text-sm">
            Manage skill categories shown in the homepage Stack section.
          </p>
        </div>
        <Button onClick={startCreate} className="h-10 rounded-xl px-4">
          <Plus className="size-4" />
          Add Category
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
              {editingId ? "Edit Stack Category" : "New Stack Category"}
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
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Category Title" className="lg:col-span-2">
                  <TextInput
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Enter category title..."
                  />
                </Field>
                <Field label="Icon">
                  <SelectInput
                    value={form.icon}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, icon: e.target.value }))
                    }
                  >
                    {ICON_OPTIONS.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </SelectInput>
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
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        tint: preset.tint,
                        glow: preset.glow,
                      }))
                    }
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      form.tint === preset.tint
                        ? "border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400"
                        : "hover:bg-muted"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <TagListInput
                label="Technologies / Tools"
                values={form.items}
                onChange={(items) => setForm((prev) => ({ ...prev, items }))}
                placeholder="Add a skill or tool..."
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
        <p className="text-muted-foreground text-sm">Loading tech stacks...</p>
      ) : records.length === 0 ? (
        <Card className="rounded-2xl border border-dashed p-10 text-center ring-0">
          <p className="text-muted-foreground text-sm">
            No tech stack categories yet. Run <code>npm run seed</code> or add
            one above.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {records.map((record) => (
            <Card key={record._id} className="rounded-2xl border p-5 ring-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`bg-muted grid size-10 place-items-center rounded-xl border ${
                      record.tint || "text-sky-500"
                    }`}
                  >
                    {renderIcon(record.icon)}
                  </div>
                  <div>
                    <h3 className="font-bold">{record.title}</h3>
                    <p className="text-muted-foreground text-xs">
                      Order: {record.order} · {record.items.length} items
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
              <div className="mt-4 flex flex-wrap gap-1.5">
                {record.items.map((item) => (
                  <span
                    key={item}
                    className="bg-background rounded-full border px-3 py-1 text-xs font-medium"
                  >
                    {item}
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
