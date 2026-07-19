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

/**
 * Products to recommend alongside `product`: same category first, then any
 * other published product to fill up to `limit`. Excludes the product itself.
 * Never throws — returns [] on error so the page still renders.
 */
export async function getRecommendedProducts(
  product: Product,
  limit = 3
): Promise<Product[]> {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_published", true)
      .neq("id", product.id)
      .order("created_at", { ascending: false });
    if (error || !data) return [];

    const others = data as Product[];
    const sameCategory = product.category
      ? others.filter((p) => p.category === product.category)
      : [];
    const rest = others.filter((p) => !sameCategory.includes(p));
    return [...sameCategory, ...rest].slice(0, limit);
  } catch {
    return [];
  }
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
