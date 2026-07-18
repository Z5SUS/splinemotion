"use client";

import * as React from "react";
import { Check, Plus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useCart } from "@/lib/cart-store";
import type { Product } from "@/lib/types";

type Props = {
  product: Pick<
    Product,
    "id" | "slug" | "title" | "price" | "thumbnail_url"
  >;
  size?: ButtonProps["size"];
  className?: string;
  showLabel?: boolean;
};

export function AddToCartButton({
  product,
  size = "default",
  className,
  showLabel = true,
}: Props) {
  const add = useCart((s) => s.add);
  const has = useCart((s) => s.items.some((i) => i.productId === product.id));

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
    <Button
      onClick={handleAdd}
      disabled={has}
      variant={has ? "secondary" : "accent"}
      size={size}
      className={className}
    >
      {has ? <Check /> : <Plus />}
      {showLabel && (has ? "In cart" : "Add to cart")}
    </Button>
  );
}
