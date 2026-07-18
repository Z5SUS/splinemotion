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
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [faved, setFaved] = React.useState(false);

  function handleEnter() {
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      void v.play().catch(() => {});
    }
  }
  function handleLeave() {
    const v = videoRef.current;
    if (v) {
      v.pause();
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg"
    >
      <Link
        href={`/p/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
      >
        {product.thumbnail_url && (
          <Image
            src={product.thumbnail_url}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-opacity duration-300 group-hover:opacity-0"
          />
        )}
        {product.video_preview_url && (
          <video
            ref={videoRef}
            src={product.video_preview_url}
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        <div className="absolute left-3 top-3">
          <Badge variant="outline" className="bg-background/80 backdrop-blur">
            {categoryLabel(product.category)}
          </Badge>
        </div>
      </Link>

      <button
        onClick={() => setFaved((f) => !f)}
        aria-label={faved ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={faved}
        className="absolute right-3 top-3 rounded-full bg-background/80 p-2 backdrop-blur transition-colors hover:bg-background"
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
          <Link href={`/p/${product.slug}`}>
            <h3 className="font-medium leading-tight hover:underline">
              {product.title}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {product.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-lg font-semibold">
            {priceLabel(product)}
          </span>
          <AddToCartButton
            product={product}
            size="sm"
            showLabel={false}
            className="px-3"
          />
        </div>
      </div>
    </motion.div>
  );
}
