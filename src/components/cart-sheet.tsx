"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart, cartTotal } from "@/lib/cart-store";
import { formatPrice, priceLabel } from "@/lib/utils";

export function CartSheet() {
  const items = useCart((s) => s.items);
  const remove = useCart((s) => s.remove);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const count = mounted ? items.length : 0;
  const total = cartTotal(items);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Open cart">
          <ShoppingBag className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-foreground">
              {count}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Your cart</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6">
          {count === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-20 text-center">
              <div className="rounded-full bg-secondary p-4">
                <ShoppingBag className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                Your cart is empty.
              </p>
              <SheetClose asChild>
                <Button variant="outline" asChild>
                  <Link href="/">Browse products</Link>
                </Button>
              </SheetClose>
            </div>
          ) : (
            <ul className="flex flex-col gap-3 py-2">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.li
                    key={item.productId}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.2 }}
                    className="flex gap-3 rounded-xl border bg-card p-3"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {item.thumbnail_url && (
                        <Image
                          src={item.thumbnail_url}
                          alt={item.title}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/p/${item.slug}`}
                          className="line-clamp-2 text-sm font-medium hover:underline"
                        >
                          {item.title}
                        </Link>
                        <button
                          onClick={() => remove(item.productId)}
                          aria-label={`Remove ${item.title}`}
                          className="text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold">
                        {priceLabel({ price: item.price })}
                      </span>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>

        {count > 0 && (
          <SheetFooter>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-lg font-semibold">
                {total === 0 ? "Free" : formatPrice(total)}
              </span>
            </div>
            <SheetClose asChild>
              <Button variant="accent" size="lg" className="w-full" asChild>
                <Link href="/checkout">Checkout</Link>
              </Button>
            </SheetClose>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              {total === 0
                ? "Instant download — no payment needed"
                : "Instant download after payment"}
            </p>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
