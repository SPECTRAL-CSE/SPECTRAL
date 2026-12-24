"use client";

import * as React from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";

export interface FieldConfig {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "select" | "checkbox" | "tags" | "image";
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
}

export interface ColumnConfig<T> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
}

interface CrudManagerProps<T extends { id: string }> {
  title: string;
  description: string;
  endpoint: string;
  columns: ColumnConfig<T>[];
  fields: FieldConfig[];
  defaultValues: Record<string, unknown>;
  transformBeforeSave?: (values: Record<string, unknown>) => Record<string, unknown>;
}

export function CrudManager<T extends { id: string }>({
  title,
  description,
  endpoint,
  columns,
  fields,
  defaultValues,
  transformBeforeSave,
}: CrudManagerProps<T>) {
  const [items, setItems] = React.useState<T[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<T | null>(null);
  const [formValues, setFormValues] = React.useState<Record<string, unknown>>(defaultValues);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<T | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [notice, setNotice] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  const pageSize = 10;

  const fetchItems = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(endpoint);
      const json = await res.json();
      setItems(json.data || []);
    } catch {
      setNotice({ type: "error", text: "Failed to load records." });
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  React.useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(q)
    );
  }, [items, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openCreate = () => {
    setEditingItem(null);
    setFormValues({ ...defaultValues });
    setModalOpen(true);
  };

  const openEdit = (item: T) => {
    setEditingItem(item);
    const values: Record<string, unknown> = { ...defaultValues };
    for (const f of fields) {
      const raw = (item as Record<string, unknown>)[f.key];
      if (f.type === "tags" && Array.isArray(raw)) {
        values[f.key] = raw.join(", ");
      } else if (raw !== undefined) {
        values[f.key] = raw;
      }
    }
    setFormValues(values);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      let payload: Record<string, unknown> = { ...formValues };
      for (const f of fields) {
        if (f.type === "tags" && typeof payload[f.key] === "string") {
          payload[f.key] = String(payload[f.key])
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
        if (f.type === "number") {
          payload[f.key] = Number(payload[f.key] || 0);
        }
      }
      if (transformBeforeSave) {
        payload = transformBeforeSave(payload);
      }

      const url = editingItem ? `${endpoint}/${editingItem.id}` : endpoint;
      const method = editingItem ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Save failed");
      }
      setModalOpen(false);
      setNotice({
        type: "success",
        text: editingItem ? "Updated successfully." : "Created successfully.",
      });
      await fetchItems();
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`${endpoint}/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      setDeleteTarget(null);
      setNotice({ type: "success", text: "Deleted successfully." });
      await fetchItems();
    } catch {
      setNotice({ type: "error", text: "Failed to delete record." });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {description}
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add New
        </Button>
      </div>

      {notice && (
        <div
          className={`rounded-md border p-3 text-sm ${
            notice.type === "success"
              ? "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
              : "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="flex items-center gap-3">
        <Input
          placeholder="Search records..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-sm"
        />
      </div>

      {loading ? (
        <div className="rounded-lg border border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800">
          Loading...
        </div>
      ) : paginated.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No records found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-3 font-medium">
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {paginated.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-slate-700 dark:text-slate-300">
                      {col.render
                        ? col.render(item)
                        : String((item as Record<string, unknown>)[col.key] ?? "")}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(item)}
                        aria-label="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(item)}
                        aria-label="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-8"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {editingItem ? `Edit ${title}` : `Add ${title}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {fields.map((f) => (
                <div key={f.key}>
                  {f.type === "checkbox" ? (
                    <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={Boolean(formValues[f.key])}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            [f.key]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-sky-600"
                      />
                      {f.label}
                    </label>
                  ) : (
                    <>
                      <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        {f.label} {f.required ? "*" : ""}
                      </label>
                      {f.type === "textarea" ? (
                        <Textarea
                          required={f.required}
                          placeholder={f.placeholder}
                          value={String(formValues[f.key] ?? "")}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              [f.key]: e.target.value,
                            }))
                          }
                        />
                      ) : f.type === "select" ? (
                        <Select
                          value={String(formValues[f.key] ?? "")}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              [f.key]: e.target.value,
                            }))
                          }
                        >
                          {f.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </Select>
                      ) : f.type === "image" ? (
                        <div className="space-y-2">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const res = await fetch("/api/upload", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    bucket: "media-assets",
                                    path: `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`,
                                    contentType: file.type,
                                    size: file.size,
                                  }),
                                });
                                const json = await res.json();
                                if (!res.ok) throw new Error(json.error || "Upload failed");
                                const putRes = await fetch(json.signedUrl, {
                                  method: "PUT",
                                  headers: { "Content-Type": file.type },
                                  body: file,
                                });
                                if (!putRes.ok) throw new Error("Failed to upload image");
                                setFormValues((prev) => ({ ...prev, [f.key]: json.publicUrl }));
                              } catch (err) {
                                alert(err instanceof Error ? err.message : "Image upload failed");
                              }
                            }}
                          />
                          {Boolean(formValues[f.key]) && (
                            <img
                              src={String(formValues[f.key])}
                              alt="Preview"
                              className="h-24 w-auto rounded border border-slate-200 object-contain"
                            />
                          )}
                        </div>
                      ) : (
                        <Input
                          type={f.type === "number" ? "number" : "text"}
                          required={f.required}
                          placeholder={f.placeholder}
                          value={String(formValues[f.key] ?? "")}
                          onChange={(e) =>
                            setFormValues((prev) => ({
                              ...prev,
                              [f.key]: e.target.value,
                            }))
                          }
                        />
                      )}
                    </>
                  )}
                </div>
              ))}

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Confirm Deletion"
        description="Are you sure you want to delete this record? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
