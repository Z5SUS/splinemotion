import { createServiceClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ProductsManager } from "@/components/admin/products-manager";
import { AdminLogout } from "@/components/admin/admin-logout";
import type { Product } from "@/lib/types";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  let orders: {
    id: string;
    email: string;
    status: string;
    amount: number;
    created_at: string;
  }[] = [];
  let products: Product[] = [];
  let revenue = 0;
  let loadError = false;

  try {
    const supabase = createServiceClient();
    const [{ data: o }, { data: p }] = await Promise.all([
      supabase
        .from("orders")
        .select("id, email, status, amount, created_at")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    orders = o ?? [];
    products = (p ?? []) as Product[];
    revenue = orders
      .filter((x) => x.status === "paid")
      .reduce((sum, x) => sum + x.amount, 0);
  } catch {
    loadError = true;
  }

  return (
    <div className="container py-10">
      <header className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
          <p className="text-muted-foreground">Spline Motion dashboard</p>
        </div>
        <AdminLogout />
      </header>

      {loadError ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="font-medium">Couldn&apos;t connect to the database.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Check your Supabase env vars.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Stat label="Paid revenue" value={formatPrice(revenue)} />
            <Stat label="Orders" value={String(orders.length)} />
            <Stat label="Products" value={String(products.length)} />
          </div>

          <div className="overflow-hidden rounded-2xl border">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-left text-muted-foreground">
                <tr>
                  <th className="p-4 font-medium">Order</th>
                  <th className="p-4 font-medium">Email</th>
                  <th className="p-4 font-medium">Amount</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-8 text-center text-muted-foreground"
                    >
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="border-t">
                      <td className="p-4 font-mono text-xs">
                        {o.id.slice(0, 8)}
                      </td>
                      <td className="p-4">{o.email}</td>
                      <td className="p-4">{formatPrice(o.amount)}</td>
                      <td className="p-4">
                        <Badge
                          variant={o.status === "paid" ? "accent" : "outline"}
                        >
                          {o.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {new Date(o.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <ProductsManager initial={products} />
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}
