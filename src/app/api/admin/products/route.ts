import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/require-admin";
import {
  slugify,
  uploadProductAsset,
  validateUpload,
  type UploadKind,
} from "@/lib/admin-products";
import type { Product } from "@/lib/types";

export const runtime = "nodejs";

/** GET /api/admin/products — all products (published + drafts). */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ products: (data ?? []) as Product[] });
}

/**
 * POST /api/admin/products — create a product.
 * Accepts multipart/form-data with fields + optional files:
 *   title, description, price (rupees), category, format, file_size,
 *   is_free ("true"/"false"), is_published ("true"/"false"),
 *   image (File), video (File), file (File)
 */
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form." }, { status: 400 });
  }

  const title = String(form.get("title") ?? "").trim();
  if (!title) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }

  const slug =
    String(form.get("slug") ?? "").trim() || slugify(title);
  const isFree = form.get("is_free") === "true";
  const priceRupees = Number(form.get("price") ?? 0);
  const price = isFree ? 0 : Math.round(priceRupees * 100); // → paise

  if (!isFree && (!Number.isFinite(price) || price <= 0)) {
    return NextResponse.json(
      { error: "Enter a valid price, or mark the product as free." },
      { status: 400 }
    );
  }

  // Validate + upload any provided files.
  const uploads: { image?: string; video?: string; file?: string } = {};
  for (const [field, kind] of [
    ["image", "image"],
    ["video", "video"],
    ["file", "file"],
  ] as [string, UploadKind][]) {
    const f = form.get(field);
    if (f instanceof File && f.size > 0) {
      const err = validateUpload(f, kind);
      if (err) return NextResponse.json({ error: err }, { status: 400 });
      const { url, path } = await uploadProductAsset(slug, kind, f);
      uploads[field as "image" | "video" | "file"] = kind === "file" ? path : url;
    }
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      slug,
      title,
      description: String(form.get("description") ?? "").trim(),
      price,
      is_free: isFree,
      category: String(form.get("category") ?? "").trim() || null,
      format: String(form.get("format") ?? "").trim() || null,
      file_size: String(form.get("file_size") ?? "").trim() || null,
      video_code: String(form.get("video_code") ?? "").trim() || null,
      thumbnail_url: uploads.image ?? null,
      video_preview_url: uploads.video ?? null,
      file_path: uploads.file ?? "",
      is_published: form.get("is_published") === "true",
    })
    .select("*")
    .single();

  if (error) {
    const conflict = error.code === "23505";
    return NextResponse.json(
      { error: conflict ? "A product with that slug already exists." : error.message },
      { status: conflict ? 409 : 500 }
    );
  }

  return NextResponse.json({ product: data as Product }, { status: 201 });
}
