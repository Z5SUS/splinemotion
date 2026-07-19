"use client";

import * as React from "react";
import { Loader2, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { Customer } from "@/app/api/admin/customers/route";

export function CustomersManager() {
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [busyEmail, setBusyEmail] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/customers");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not load customers.");
        return;
      }
      setCustomers(data.customers);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function remove(email: string) {
    if (
      !confirm(
        `Delete customer "${email}"? This removes all their orders and download links. This can't be undone.`
      )
    ) {
      return;
    }
    setBusyEmail(email);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/customers?email=${encodeURIComponent(email)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setCustomers((cur) => cur.filter((c) => c.email !== email));
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Could not delete customer.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyEmail(null);
    }
  }

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
        <p className="text-muted-foreground">
          {loading
            ? "Loading…"
            : `${customers.length} customer${customers.length === 1 ? "" : "s"}`}
        </p>
      </header>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border p-12 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : customers.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed p-12 text-center">
          <div className="rounded-full bg-secondary p-3">
            <Users className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">No customers yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 text-left text-muted-foreground">
              <tr>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Orders</th>
                <th className="p-4 font-medium">Spent</th>
                <th className="p-4 font-medium">Last order</th>
                <th className="p-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.email} className="border-t align-middle">
                  <td className="p-4 font-medium">{c.email}</td>
                  <td className="p-4">{c.orders}</td>
                  <td className="p-4">{formatPrice(c.spent)}</td>
                  <td className="p-4 text-muted-foreground">
                    {new Date(c.last_order).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(c.email)}
                        disabled={busyEmail === c.email}
                        title="Delete customer"
                      >
                        {busyEmail === c.email ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <Trash2 />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
