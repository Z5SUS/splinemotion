import { randomBytes } from "crypto";
import { createServiceClient } from "@/lib/supabase/server";

const TTL_HOURS = Number(process.env.DOWNLOAD_TOKEN_TTL_HOURS ?? "72");

export function generateToken(): string {
  return randomBytes(24).toString("base64url");
}

/**
 * Create one download token per product in an order. Returns the tokens
 * paired with product info so we can build links for the email + success page.
 */
export async function createDownloadTokens(
  orderId: string,
  productIds: string[]
): Promise<{ productId: string; token: string }[]> {
  const supabase = createServiceClient();
  const expiresAt = new Date(
    Date.now() + TTL_HOURS * 60 * 60 * 1000
  ).toISOString();

  const rows = productIds.map((productId) => ({
    token: generateToken(),
    order_id: orderId,
    product_id: productId,
    expires_at: expiresAt,
  }));

  const { error } = await supabase.from("download_tokens").insert(rows);
  if (error) throw new Error(`Failed to create tokens: ${error.message}`);

  return rows.map((r) => ({ productId: r.product_id, token: r.token }));
}

/**
 * Validate a token and, if good, return a short-lived signed URL to the
 * private file. Increments the download counter. Returns null if invalid/expired.
 */
export async function resolveDownload(
  token: string
): Promise<{ url: string; title: string } | null> {
  const supabase = createServiceClient();

  const { data: tokenRow, error } = await supabase
    .from("download_tokens")
    .select("token, product_id, expires_at, order_id, download_count")
    .eq("token", token)
    .maybeSingle();

  if (error || !tokenRow) return null;
  if (new Date(tokenRow.expires_at).getTime() < Date.now()) return null;

  // Confirm the order is paid before serving anything.
  const { data: order } = await supabase
    .from("orders")
    .select("status")
    .eq("id", tokenRow.order_id)
    .maybeSingle();
  if (!order || order.status !== "paid") return null;

  const { data: product } = await supabase
    .from("products")
    .select("file_path, title")
    .eq("id", tokenRow.product_id)
    .maybeSingle();
  if (!product?.file_path) return null;

  const { data: signed, error: signErr } = await supabase.storage
    .from("files")
    .createSignedUrl(product.file_path, 60 * 5, { download: true });
  if (signErr || !signed) return null;

  await supabase
    .from("download_tokens")
    .update({ download_count: (tokenRow.download_count ?? 0) + 1 })
    .eq("token", token);

  return { url: signed.signedUrl, title: product.title };
}
