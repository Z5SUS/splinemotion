"use client";

import * as React from "react";
import { Check, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

type Size = "sm" | "default" | "lg";

type Props = {
  product: Pick<
    Product,
    "id" | "slug" | "title" | "price" | "thumbnail_url"
  >;
  size?: Size;
  className?: string;
  showLabel?: boolean;
};

const SIZES: Record<
  Size,
  {
    base: string;
    trailing: string;
    circle: string;
    icon: string;
    text: string;
    gap: string;
  }
> = {
  sm: { base: "p-1", trailing: "pr-2.5", circle: "h-7 w-7", icon: "h-3.5 w-3.5", text: "text-sm", gap: "gap-2" },
  default: { base: "p-1.5", trailing: "pr-3.5", circle: "h-8 w-8", icon: "h-4 w-4", text: "text-sm", gap: "gap-2.5" },
  lg: { base: "p-2", trailing: "pr-4", circle: "h-9 w-9", icon: "h-4 w-4", text: "text-base", gap: "gap-3" },
};

/**
 * Duotone add-to-cart button: a rounded pill with a filled-purple circle on the
 * left holding the cart icon, and a `+` on the right. Swaps to a check / "In
 * cart" state once the product is in the cart. When there's no trailing content
 * (icon-only + in-cart) the padding stays symmetric so the circle is centered.
 */
export function AddToCartButton({
  product,
  size = "default",
  className,
  showLabel = true,
}: Props) {
  const add = useCart((s) => s.add);
  const has = useCart((s) => s.items.some((i) => i.productId === product.id));
  const s = SIZES[size];

  // Trailing content = the label and/or the `+`. Present unless we're icon-only
  // AND already in the cart (check icon with nothing after it).
  const hasTrailing = showLabel || !has;

  function handleAdd() {
    add({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      thumbnail_url: product.thumbnail_url,
    });
  }

  return (
    <button
      onClick={handleAdd}
      disabled={has}
      aria-label={has ? "In cart" : "Add to cart"}
      className={cn(
        "relative z-10 inline-flex items-center rounded-full border font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none",
        has
          ? "border-transparent bg-secondary text-secondary-foreground"
          : "border-border bg-card text-foreground hover:bg-secondary",
        s.base,
        hasTrailing && s.trailing,
        hasTrailing && s.gap,
        s.text,
        className
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full",
          s.circle,
          has ? "bg-secondary-foreground/15 text-foreground" : "bg-accent text-accent-foreground"
        )}
      >
        {has ? <Check className={s.icon} /> : <ShoppingCart className={s.icon} />}
      </span>

      {showLabel && <span>{has ? "In cart" : "Add to cart"}</span>}

      {!has && <Plus className={cn("shrink-0", s.icon)} />}
    </button>
  );
}
