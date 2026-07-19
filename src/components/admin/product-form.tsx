"use client";

import * as React from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categoryLabel } from "@/lib/products";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

/** Built-in categories shown in the dropdown. Values are stored as slugs. */
const PRESET_CATEGORIES = [
  { value: "ae_project", label: "AE Project File" },
  { value: "sfx_pack", label: "SFX Pack" },
];

/**
 * Create/edit form for a product. Submits multipart/form-data so file inputs
 * ride along. On edit, files are optional — only replace what you upload.
 */
export function ProductForm({
  product,
  onSaved,
}: {
  product: Product | null;
  onSaved: () => void;
}) {
  const editing = Boolean(product);
  const [isFree, setIsFree] = React.useState(product?.is_free ?? false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    form.set("is_free", String(isFree));
    // Checkbox → explicit boolean strings the API expects.
    form.set("is_published", form.get("is_published") === "on" ? "true" : "false");

    const url = editing
      ? `/api/admin/products/${product!.id}`
      : "/api/admin/products";
    const method = editing ? "PATCH" : "POST";

    try {
      const res = await fetch(url, { method, body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      onSaved();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Title" required>
        <Input name="title" required defaultValue={product?.title ?? ""} />
      </Field>

      {editing && (
        <Field label="Slug" hint="URL-safe id. Change with care — it alters the product link.">
          <Input name="slug" defaultValue={product?.slug ?? ""} />
        </Field>
      )}

      <Field label="Description">
        <textarea
          name="description"
          rows={3}
          defaultValue={product?.description ?? ""}
          className="flex w-full rounded-xl border border-input bg-transparent px-4 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Category">
          <CategorySelect defaultValue={product?.category ?? ""} />
        </Field>
        <Field label="Format" hint="e.g. After Effects 2023+">
          <Input name="format" defaultValue={product?.format ?? ""} />
        </Field>
      </div>

      <Field
        label="Video code"
        hint="Optional. A short code shoppers can search by (e.g. SM-102)."
      >
        <Input name="video_code" defaultValue={product?.video_code ?? ""} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="File size" hint="e.g. 820 MB">
          <Input name="file_size" defaultValue={product?.file_size ?? ""} />
        </Field>
        <Field label="Price (₹)">
          <Input
            name="price"
            type="number"
            min="0"
            step="1"
            disabled={isFree}
            defaultValue={
              product && !product.is_free ? product.price / 100 : ""
            }
            placeholder={isFree ? "Free" : "499"}
          />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isFree}
          onChange={(e) => setIsFree(e.target.checked)}
          className="h-4 w-4 rounded border-input"
        />
        Free product (skips payment)
      </label>

      <div className="space-y-3 rounded-xl border border-dashed p-4">
        <p className="text-sm font-medium">Media &amp; files</p>
        <FileField
          label="Preview image"
          name="image"
          accept="image/*"
          hint={product?.thumbnail_url ? "Uploading replaces the current image." : "PNG/JPG/WebP, max 10 MB."}
        />
        <FileField
          label="Preview video"
          name="video"
          accept="video/*"
          hint={product?.video_preview_url ? "Uploading replaces the current video." : "MP4/WebM/MOV, max 100 MB."}
        />
        <FileField
          label="Deliverable file"
          name="file"
          hint={product?.file_path ? "A deliverable is set. Uploading replaces it." : "The file buyers download. Max 200 MB."}
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={product?.is_published ?? false}
          className="h-4 w-4 rounded border-input"
        />
        Published (visible on the storefront)
      </label>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" variant="accent" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="animate-spin" /> Saving…
            </>
          ) : editing ? (
            "Save changes"
          ) : (
            "Create product"
          )}
        </Button>
      </div>
    </form>
  );
}

/**
 * Category picker: a dropdown of preset categories (plus any pre-existing custom
 * value on edit), with an "Add new category" action that reveals a text input.
 * Emits the chosen value through a hidden `category` field so the surrounding
 * FormData submit is unchanged.
 */
function CategorySelect({ defaultValue }: { defaultValue: string }) {
  const presetValues = PRESET_CATEGORIES.map((c) => c.value);
  const hasCustomDefault = Boolean(defaultValue) && !presetValues.includes(defaultValue);

  const [value, setValue] = React.useState(defaultValue);
  const [adding, setAdding] = React.useState(false);
  const [custom, setCustom] = React.useState("");

  const options = React.useMemo(() => {
    const opts = [...PRESET_CATEGORIES];
    if (hasCustomDefault) {
      opts.push({ value: defaultValue, label: categoryLabel(defaultValue) });
    }
    return opts;
  }, [defaultValue, hasCustomDefault]);

  const selectClass =
    "flex h-11 w-full rounded-xl border border-input bg-transparent px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  if (adding) {
    return (
      <div className="space-y-2">
        <input type="hidden" name="category" value={custom.trim()} />
        <Input
          autoFocus
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="New category name"
        />
        <button
          type="button"
          onClick={() => {
            setAdding(false);
            setCustom("");
          }}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <input type="hidden" name="category" value={value} />
      <select
        className={cn(selectClass, !value && "text-muted-foreground")}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      >
        <option value="">Select a category</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => setAdding(true)}
        className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
      >
        <Plus className="h-3 w-3" /> Add new category
      </button>
    </div>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function FileField({
  label,
  name,
  accept,
  hint,
}: {
  label: string;
  name: string;
  accept?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <input
        type="file"
        name={name}
        accept={accept}
        className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-secondary-foreground hover:file:bg-secondary/80"
      />
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
