import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductGrid } from "@/components/product-grid";
import { ProfileHero } from "@/components/profile-hero";
import { getPublishedProducts } from "@/lib/products";
import type { Product } from "@/lib/types";

export const revalidate = 60;

export default async function HomePage() {
  let products: Product[] = [];
  let loadError = false;
  try {
    products = await getPublishedProducts();
  } catch {
    loadError = true;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Link-in-bio profile header */}
        <ProfileHero />

        {/* Products */}
        <section id="products" className="container scroll-mt-20 py-6">
          <div className="mb-6 text-center">
            <h2 className="text-lg font-semibold tracking-tight">
              Shop the drops
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Everything is delivered as an instant download.
            </p>
          </div>

          {loadError ? (
            <div className="rounded-2xl border border-dashed p-10 text-center">
              <p className="font-medium">Couldn&apos;t load products.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add your Supabase keys to <code>.env.local</code> and run{" "}
                <code>npm run seed</code>.
              </p>
            </div>
          ) : (
            <ProductGrid products={products} />
          )}
        </section>

        {/* FAQ */}
        <section id="faq" className="container scroll-mt-20 py-16">
          <div className="mx-auto max-w-2xl">
            <h2 className="mb-8 text-center text-lg font-semibold tracking-tight">
              Frequently asked
            </h2>
            <div className="grid gap-4">
              {FAQ.map((f) => (
                <div key={f.q} className="rounded-2xl border bg-card p-6">
                  <h3 className="font-medium">{f.q}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

const FAQ = [
  {
    q: "How do I get my files?",
    a: "Right after checkout you get download links on the confirmation page and by email. Links stay valid so you can re-download.",
  },
  {
    q: "What software do I need?",
    a: "Each product lists its required version on its page — most AE projects need After Effects 2022 or newer.",
  },
  {
    q: "Can I use these commercially?",
    a: "Yes. Everything ships with a royalty-free license for personal and commercial projects.",
  },
  {
    q: "Do you offer refunds?",
    a: "Because these are instant-download digital goods, sales are final. Reach out if a file is broken and we'll fix it.",
  },
];
