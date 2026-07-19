import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Download, FileType, HardDrive, Hash, Tag } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductPreview } from "@/components/product-preview";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { BuyNowButton } from "@/components/buy-now-button";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import {
  getProductBySlug,
  getRecommendedProducts,
  categoryLabel,
} from "@/lib/products";
import { priceLabel } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) return { title: "Product not found" };
  return {
    title: product.title,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) notFound();

  const recommended = await getRecommendedProducts(product);

  const specs = [
    { icon: Tag, label: "Category", value: categoryLabel(product.category) },
    { icon: FileType, label: "Format", value: product.format ?? "—" },
    { icon: HardDrive, label: "File size", value: product.file_size ?? "—" },
    ...(product.video_code
      ? [{ icon: Hash, label: "Video code", value: product.video_code }]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      {/* pb leaves room for the sticky purchase bar. */}
      <main className="container flex-1 py-8 pb-28">
        <Link
          href="/#products"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          <ProductPreview
            videoUrl={product.video_preview_url}
            thumbnailUrl={product.thumbnail_url}
            title={product.title}
          />

          <div className="flex flex-col">
            <Badge variant="outline" className="mb-3 w-fit">
              {categoryLabel(product.category)}
            </Badge>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {product.title}
            </h1>

            {/* Specs sit above the description. */}
            <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3">
              {specs.map((s) => (
                <div key={s.label} className="bg-card p-4">
                  <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                    <s.icon className="h-3.5 w-3.5" /> {s.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 text-pretty leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </div>
        </div>

        {recommended.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-lg font-semibold tracking-tight">
              You might also like
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Sticky purchase bar — price + add to cart + buy now. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <span className="text-xl font-semibold sm:text-2xl">
              {priceLabel(product)}
            </span>
            <p className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
              <Download className="h-3.5 w-3.5" /> Instant download
            </p>
          </div>
          <div className="flex items-center gap-2">
            <AddToCartButton product={product} size="lg" showLabel={false} />
            <BuyNowButton product={product} size="lg" />
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
