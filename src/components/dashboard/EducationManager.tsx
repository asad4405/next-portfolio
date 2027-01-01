"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Calendar, GraduationCap, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  StatusBanner,
  TextArea,
  TextInput,
} from "@/components/dashboard/FormControls";

interface EducationRecord {
  _id: string;
  degree: string;
  field?: string;
  institution: string;
  location: string;
  period: string;
  status?: string;
  description?: string;
  order: number;
}

const EMPTY_FORM = {
  degree: "",
  field: "",
  institution: "",
  location: "Bangladesh",
  period: "",
  status: "",
  description: "",
  order: 0,
};

export function EducationManager() {
  const [records, setRecords] = useState<EducationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function loadEducation() {
    setLoading(true);
    try {
      const res = await fetch("/api/education", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load education records");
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
        const res = await fetch("/api/education", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load education records");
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

  function startEdit(record: EducationRecord) {
    setEditingId(record._id);
    setForm({
      degree: record.degree,
      field: record.field || "",
      institution: record.institution,
      location: record.location,
      period: record.period,
      status: record.status || "",
      description: record.description || "",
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
      const url = editingId ? `/api/education/${editingId}` : "/api/education";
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
          ? "Education record updated."
          : "Education record created.",
      });
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadEducation();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, degree: string) {
    if (!window.confirm(`Delete education record "${degree}"?`)) return;
    setStatus(null);
    try {
      const res = await fetch(`/api/education/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Delete failed");
      }
      setRecords((prev) => prev.filter((item) => item._id !== id));
      setStatus({ type: "success", message: `Deleted "${degree}".` });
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
          <h2 className="text-2xl font-bold tracking-tight">Education</h2>
          <p className="text-muted-foreground text-sm">
            Manage academic qualifications shown on the homepage.
          </p>
        </div>
        <Button onClick={startCreate} className="h-10 rounded-xl px-4">
          <Plus className="size-4" />
          Add Education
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
              {editingId ? "Edit Education" : "New Education"}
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
                <Field label="Degree">
                  <TextInput
                    required
                    value={form.degree}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, degree: e.target.value }))
                    }
                    placeholder="Enter degree..."
                  />
                </Field>
                <Field label="Field / Group">
                  <TextInput
                    value={form.field}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, field: e.target.value }))
                    }
                    placeholder="Enter field or group..."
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
                    placeholder="Enter institution name..."
                  />
                </Field>
                <Field label="Location">
                  <TextInput
                    required
                    value={form.location}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                    placeholder="Enter location..."
                  />
                </Field>
                <Field label="Period">
                  <TextInput
                    required
                    value={form.period}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, period: e.target.value }))
                    }
                    placeholder="Enter period..."
                  />
                </Field>
                <Field label="Status">
                  <TextInput
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                    placeholder="Enter status..."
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
              <Field label="Description">
                <TextArea
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Enter optional details..."
                />
              </Field>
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
        <p className="text-muted-foreground text-sm">Loading education...</p>
      ) : records.length === 0 ? (
        <Card className="rounded-2xl border border-dashed p-10 text-center ring-0">
          <p className="text-muted-foreground text-sm">
            No education records yet. Run <code>npm run seed</code> or add one
            above.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {records.map((record) => (
            <Card key={record._id} className="rounded-2xl border p-5 ring-0">
              <div className="flex items-start justify-between gap-2">
                <div className="grid size-10 place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                  <GraduationCap className="size-5" />
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => startEdit(record)}
                    aria-label={`Edit ${record.degree}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(record._id, record.degree)}
                    aria-label={`Delete ${record.degree}`}
                    className="hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold">{record.degree}</h3>
                  {record.status && (
                    <Badge variant="outline">{record.status}</Badge>
                  )}
                </div>
                {record.field && (
                  <p className="text-sm font-medium text-sky-600 dark:text-sky-400">
                    {record.field}
                  </p>
                )}
                <p className="text-muted-foreground mt-1 text-sm">
                  {record.institution}
                </p>
                <div className="text-muted-foreground mt-2 flex flex-wrap gap-3 text-xs">
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    {record.period}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {record.location}
                  </span>
                </div>
                {record.description && (
                  <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
                    {record.description}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
