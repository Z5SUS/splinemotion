import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/require-admin";
import {
  removeDeliverable,
  removePreviewByUrl,
  uploadProductAsset,
  validateUpload,
  type UploadKind,
} from "@/lib/admin-products";
import type { Product } from "@/lib/types";

export const runtime = "nodejs";

/**
 * PATCH /api/admin/products/[id]
 * Multipart form. Only provided fields are updated. New files replace old
 * ones (the old object is deleted best-effort).
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const { id } = await params;
  const supabase = createServiceClient();

  const { data: existing } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const product = existing as Product;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form." }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  const has = (k: string) => form.has(k);

  if (has("title")) patch.title = String(form.get("title")).trim();
  if (has("slug")) patch.slug = String(form.get("slug")).trim();
  if (has("description")) patch.description = String(form.get("description")).trim();
  if (has("category")) patch.category = String(form.get("category")).trim() || null;
  if (has("format")) patch.format = String(form.get("format")).trim() || null;
  if (has("file_size")) patch.file_size = String(form.get("file_size")).trim() || null;
  if (has("video_code")) patch.video_code = String(form.get("video_code")).trim() || null;
  if (has("is_published")) patch.is_published = form.get("is_published") === "true";

  // Free/price are linked: free forces price to 0.
  const willBeFree = has("is_free")
    ? form.get("is_free") === "true"
    : product.is_free;
  if (has("is_free")) patch.is_free = willBeFree;
  if (has("price") || has("is_free")) {
    if (willBeFree) {
      patch.price = 0;
    } else if (has("price")) {
      const price = Math.round(Number(form.get("price")) * 100);
      if (!Number.isFinite(price) || price <= 0) {
        return NextResponse.json(
          { error: "Enter a valid price, or mark the product as free." },
          { status: 400 }
        );
      }
      patch.price = price;
    }
  }

  const slugForUpload = (patch.slug as string) || product.slug;

  // Handle replacement uploads.
  const replacements: [string, UploadKind, keyof Product, "url" | "path"][] = [
    ["image", "image", "thumbnail_url", "url"],
    ["video", "video", "video_preview_url", "url"],
    ["file", "file", "file_path", "path"],
  ];
  for (const [field, kind, column] of replacements) {
    const f = form.get(field);
    if (f instanceof File && f.size > 0) {
      const err = validateUpload(f, kind);
      if (err) return NextResponse.json({ error: err }, { status: 400 });
      const { url, path } = await uploadProductAsset(slugForUpload, kind, f);
      const value = kind === "file" ? path : url;
      patch[column as string] = value;
      // Remove the previous object (best effort).
      if (kind === "file") await removeDeliverable(product.file_path || null);
      else await removePreviewByUrl(product[column] as string | null);
    }
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ product });
  }

  const { data, error } = await supabase
    .from("products")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    const conflict = error.code === "23505";
    return NextResponse.json(
      { error: conflict ? "A product with that slug already exists." : error.message },
      { status: conflict ? 409 : 500 }
    );
  }
  return NextResponse.json({ product: data as Product });
}

/** DELETE /api/admin/products/[id] — removes the row and its storage objects. */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const { id } = await params;
  const supabase = createServiceClient();

  const { data: existing } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const product = existing as Product;

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Clean up storage objects (best effort — don't fail the delete on these).
  await Promise.allSettled([
    removePreviewByUrl(product.thumbnail_url),
    removePreviewByUrl(product.video_preview_url),
    removeDeliverable(product.file_path || null),
  ]);

  return NextResponse.json({ ok: true });
}
