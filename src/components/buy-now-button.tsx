"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useCart } from "@/lib/cart-store";
import type { Product } from "@/lib/types";

type Props = {
  product: Pick<Product, "id" | "slug" | "title" | "price" | "thumbnail_url">;
  size?: ButtonProps["size"];
  className?: string;
};

/**
 * Buy now: ensures the product is in the cart, then jumps straight to checkout.
 * Skips the cart sheet for a faster single-item purchase.
 */
export function BuyNowButton({ product, size = "lg", className }: Props) {
  const add = useCart((s) => s.add);
  const router = useRouter();

  function handleBuy() {
    add({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      thumbnail_url: product.thumbnail_url,
    });
    router.push("/checkout");
  }

  return (
    <Button variant="accent" size={size} className={className} onClick={handleBuy}>
      <Zap /> Buy now
    </Button>
  );
}
