"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

type OrderLink = { title: string; price: number; url: string };
type OrderData = {
  order: { id: string; email: string; status: string; amount: number };
  links: OrderLink[];
};

export function SuccessDownloads() {
  const params = useSearchParams();
  const orderId = params.get("order");
  const [data, setData] = React.useState<OrderData | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!orderId) {
      setError("No order specified.");
      return;
    }
    fetch(`/api/orders/${orderId}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Failed to load order.");
        setData(json);
      })
      .catch((e) => setError(e.message));
  }, [orderId]);

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-dashed p-10 text-center">
        <p className="font-medium">{error}</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link href="/">Back to store</Link>
        </Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const paid = data.order.status === "paid";

  return (
    <div className="mx-auto max-w-lg">
      <div className="flex flex-col items-center text-center">
        <div className="rounded-full bg-accent/10 p-3">
          <CheckCircle2 className="h-8 w-8 text-accent" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">
          {paid ? "You're all set" : "Payment pending"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {paid ? (
            <>
              A copy of these links was sent to{" "}
              <span className="font-medium text-foreground">
                {data.order.email}
              </span>
              .
            </>
          ) : (
            "We'll email your links as soon as payment clears."
          )}
        </p>
      </div>

      {paid && (
        <ul className="mt-8 flex flex-col gap-3">
          {data.links.map((link) => (
            <li
              key={link.url}
              className="flex items-center justify-between gap-4 rounded-2xl border bg-card p-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{link.title}</p>
                <p className="text-sm text-muted-foreground">
                  {formatPrice(link.price)}
                </p>
              </div>
              <Button variant="accent" size="sm" asChild>
                <a href={link.url} download>
                  <Download /> Download
                </a>
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 text-center">
        <Button variant="ghost" asChild>
          <Link href="/#products">Continue shopping</Link>
        </Button>
      </div>
    </div>
  );
}
