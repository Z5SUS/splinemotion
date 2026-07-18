import { createServiceClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

/**
 * Fetch published products. Uses the service client so the storefront works
 * even before RLS policies are dialled in; only published rows are returned.
 */
export async function getPublishedProducts(): Promise<Product[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Failed to load products: ${error.message}`);
  return (data ?? []) as Product[];
}

export async function getProductBySlug(
  slug: string
): Promise<Product | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) throw new Error(`Failed to load product: ${error.message}`);
  return (data as Product) ?? null;
}

/** Human-readable label for a category slug. */
export function categoryLabel(category: string | null): string {
  switch (category) {
    case "ae_project":
      return "AE Project";
    case "sfx_pack":
      return "SFX Pack";
    default:
      return category ?? "Asset";
  }
}
