import { createServiceClient } from "@/lib/supabase/server";

export const PREVIEWS_BUCKET = "previews";
export const FILES_BUCKET = "files";

// Upload guards. Serverless request bodies are capped well below these on most
// hosts; large deliverables need direct-to-storage uploads (a follow-up).
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_FILE_BYTES = 200 * 1024 * 1024; // 200 MB

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export type UploadKind = "image" | "video" | "file";

function extFor(file: File): string {
  const fromName = file.name.includes(".")
    ? file.name.slice(file.name.lastIndexOf(".") + 1).toLowerCase()
    : "";
  if (fromName) return fromName;
  // Fall back to a sane default from the mime type.
  if (file.type === "image/jpeg") return "jpg";
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  if (file.type === "video/mp4") return "mp4";
  return "bin";
}

/** Validate a File against the allowed types/size for its kind. */
export function validateUpload(
  file: File,
  kind: UploadKind
): string | null {
  if (kind === "image") {
    if (!IMAGE_TYPES.includes(file.type))
      return "Preview image must be PNG, JPEG, WebP, or GIF.";
    if (file.size > MAX_IMAGE_BYTES) return "Preview image is too large (max 10 MB).";
  } else if (kind === "video") {
    if (!VIDEO_TYPES.includes(file.type))
      return "Preview video must be MP4, WebM, or MOV.";
    if (file.size > MAX_VIDEO_BYTES) return "Preview video is too large (max 100 MB).";
  } else {
    if (file.size > MAX_FILE_BYTES)
      return "Deliverable file is too large for direct upload (max 200 MB).";
  }
  return null;
}

/**
 * Upload a File to storage. Preview media (image/video) → public `previews`
 * bucket and returns a public URL. Deliverables (file) → private `files`
 * bucket and returns the storage path (to sign later).
 */
export async function uploadProductAsset(
  slug: string,
  kind: UploadKind,
  file: File
): Promise<{ url?: string; path: string }> {
  const supabase = createServiceClient();
  const bucket = kind === "file" ? FILES_BUCKET : PREVIEWS_BUCKET;
  const folder = kind === "image" ? "thumbnails" : kind === "video" ? "videos" : "deliverables";
  const path = `${folder}/${slug}-${Date.now()}.${extFor(file)}`;

  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error } = await supabase.storage.from(bucket).upload(path, bytes, {
    contentType: file.type || "application/octet-stream",
    upsert: true,
  });
  if (error) throw new Error(`Upload failed: ${error.message}`);

  if (kind === "file") {
    return { path };
  }
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

/** Best-effort removal of a public preview URL's object from the previews bucket. */
export async function removePreviewByUrl(url: string | null): Promise<void> {
  if (!url) return;
  const marker = `/${PREVIEWS_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return; // not one of ours (e.g. Cloudinary/Unsplash)
  const path = url.slice(idx + marker.length);
  const supabase = createServiceClient();
  await supabase.storage.from(PREVIEWS_BUCKET).remove([path]);
}

/** Best-effort removal of a deliverable from the private files bucket. */
export async function removeDeliverable(path: string | null): Promise<void> {
  if (!path) return;
  // Skip seed placeholders / anything that isn't a real uploaded object.
  const supabase = createServiceClient();
  await supabase.storage.from(FILES_BUCKET).remove([path]);
}

/** Slugify a title into a URL-safe slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
