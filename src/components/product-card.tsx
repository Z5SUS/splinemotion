"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { priceLabel, cn } from "@/lib/utils";
import { categoryLabel } from "@/lib/products";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const [faved, setFaved] = React.useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg"
    >
      {/* Stretched link makes the whole card clickable. Interactive children
          (favorite, add-to-cart) sit above it with a higher z-index. */}
      <Link
        href={`/p/${product.slug}`}
        aria-label={product.title}
        className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      />

      <div className="relative block aspect-[4/3] overflow-hidden bg-muted">
        {product.thumbnail_url && (
          <Image
            src={product.thumbnail_url}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        )}
        <div className="absolute left-3 top-3">
          <Badge variant="outline" className="bg-background/80 backdrop-blur">
            {categoryLabel(product.category)}
          </Badge>
        </div>
      </div>

      <button
        onClick={() => setFaved((f) => !f)}
        aria-label={faved ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={faved}
        className="absolute right-3 top-3 z-10 rounded-full bg-background/80 p-2 backdrop-blur transition-colors hover:bg-background"
      >
        <Heart
          className={cn(
            "h-4 w-4 transition-colors",
            faved
              ? "fill-accent text-accent"
              : "text-muted-foreground"
          )}
        />
      </button>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex-1">
          <h3 className="font-medium leading-tight">{product.title}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
            {product.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-lg font-semibold">
            {priceLabel(product)}
          </span>
          <AddToCartButton product={product} size="sm" showLabel={false} />
        </div>
      </div>
    </motion.div>
  );
}
