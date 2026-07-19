"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { Input } from "@/components/ui/input";
import { categoryLabel } from "@/lib/products";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ProductGrid({ products }: { products: Product[] }) {
  const categories = React.useMemo(() => {
    const set = new Set<string>();
    for (const p of products) if (p.category) set.add(p.category);
    return Array.from(set);
  }, [products]);

  const [active, setActive] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");

  const code = query.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (active && p.category !== active) return false;
    // Search matches the video code, the product name, or any keyword in the
    // description so shoppers can find things by what they're for.
    if (code) {
      const inCode = p.video_code?.toLowerCase().includes(code) ?? false;
      const inTitle = p.title.toLowerCase().includes(code);
      const inDescription =
        p.description?.toLowerCase().includes(code) ?? false;
      if (!inCode && !inTitle && !inDescription) return false;
    }
    return true;
  });

  return (
    <div>
      <div className="mx-auto mb-6 max-w-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, keyword, or code…"
            aria-label="Search products by name, keyword, or video code"
            className="pl-9 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {categories.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <Pill selected={active === null} onClick={() => setActive(null)}>
            All
          </Pill>
          {categories.map((c) => (
            <Pill
              key={c}
              selected={active === c}
              onClick={() => setActive(c)}
            >
              {categoryLabel(c)}
            </Pill>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">
          {code
            ? `No products match “${query.trim()}”.`
            : "No products yet. Check back soon."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function Pill({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
        selected
          ? "border-transparent bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
