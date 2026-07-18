"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Loader2, Lock, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart, cartTotal } from "@/lib/cart-store";
import { formatPrice, priceLabel } from "@/lib/utils";

const devPay = process.env.NEXT_PUBLIC_ENABLE_DEV_PAY === "true";

export function CheckoutForm() {
  const router = useRouter();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const [mounted, setMounted] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => setMounted(true), []);

  const total = cartTotal(items);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          productIds: items.map((i) => i.productId),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      if (data.status === "paid") {
        clear();
        router.push(`/success?order=${data.orderId}`);
      } else {
        // Real-payment handoff would happen here.
        setError(
          "Payments aren't wired up yet. Enable dev-pay to test checkout."
        );
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (mounted && items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed py-20 text-center">
        <div className="rounded-full bg-secondary p-4">
          <ShoppingBag className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Button variant="outline" asChild>
          <Link href="/#products">Browse products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      {/* Form */}
      <form onSubmit={handleSubmit} className="order-2 lg:order-1">
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="font-medium">Where should we send your files?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We&apos;ll email your download links to this address.
          </p>
          <div className="mt-4">
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
              Email
            </label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="accent"
            size="lg"
            className="mt-6 w-full"
            disabled={loading || !mounted}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" /> Processing…
              </>
            ) : (
              <>
                <Lock /> {total === 0 ? "Get for free" : `Pay ${formatPrice(total)}`}
              </>
            )}
          </Button>

          {total === 0 ? (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              No payment needed — we&apos;ll email your download links.
            </p>
          ) : (
            devPay && (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Dev mode: payment is simulated. No card required.
              </p>
            )
          )}
        </div>
      </form>

      {/* Summary */}
      <aside className="order-1 lg:order-2">
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="mb-4 font-medium">Order summary</h2>
          <ul className="flex flex-col gap-3">
            {mounted &&
              items.map((item) => (
                <li key={item.productId} className="flex gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {item.thumbnail_url && (
                      <Image
                        src={item.thumbnail_url}
                        alt={item.title}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <span className="line-clamp-2 text-sm">{item.title}</span>
                    <span className="shrink-0 text-sm font-medium">
                      {priceLabel({ price: item.price })}
                    </span>
                  </div>
                </li>
              ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t pt-4">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="text-lg font-semibold">
              {total === 0 ? "Free" : formatPrice(total)}
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}
