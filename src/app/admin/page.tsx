import { createServiceClient } from "@/lib/supabase/server";
import { getSocialOverrides } from "@/lib/site-settings";
import { ProductsManager } from "@/components/admin/products-manager";
import { ProfileSettings } from "@/components/admin/profile-settings";
import { CustomersManager } from "@/components/admin/customers-manager";
import { AdminShell } from "@/components/admin/admin-shell";
import type { Product } from "@/lib/types";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  let products: Product[] = [];
  let loadError = false;

  try {
    const supabase = createServiceClient();
    const { data } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    products = (data ?? []) as Product[];
  } catch {
    loadError = true;
  }

  const socialOverrides = await getSocialOverrides();

  const products_ = loadError ? (
    <div className="rounded-2xl border border-dashed p-10 text-center">
      <p className="font-medium">Couldn&apos;t connect to the database.</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Check your Supabase env vars.
      </p>
    </div>
  ) : (
    <ProductsManager initial={products} />
  );

  return (
    <AdminShell
      profile={<ProfileSettings overrides={socialOverrides} />}
      customers={<CustomersManager />}
      products={products_}
    />
  );
}
