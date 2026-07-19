"use client";

import * as React from "react";
import Image from "next/image";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductForm } from "@/components/admin/product-form";
import { priceLabel } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ProductsManager({ initial }: { initial: Product[] }) {
  const [products, setProducts] = React.useState<Product[]>(initial);
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function refresh() {
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products);
    }
  }

  async function togglePublished(p: Product) {
    setBusyId(p.id);
    setError(null);
    const form = new FormData();
    form.set("is_published", String(!p.is_published));
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      body: form,
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((cur) => cur.map((x) => (x.id === p.id ? data.product : x)));
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not update product.");
    }
    setBusyId(null);
  }

  async function remove(p: Product) {
    if (!confirm(`Delete "${p.title}"? This also removes its uploaded files. This can't be undone.`)) {
      return;
    }
    setBusyId(p.id);
    setError(null);
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((cur) => cur.filter((x) => x.id !== p.id));
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not delete product.");
    }
    setBusyId(null);
  }

  function onSaved() {
    setCreating(false);
    setEditing(null);
    refresh();
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
          <p className="text-muted-foreground">
            {products.length} total. Drafts are hidden from the storefront.
          </p>
        </div>
        <Button onClick={() => setCreating(true)} variant="accent">
          <Plus /> Add product
        </Button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border">
        <table className="w-full text-sm">
          <thead className="bg-secondary/50 text-left text-muted-foreground">
            <tr>
              <th className="p-4 font-medium">Product</th>
              <th className="p-4 font-medium">Price</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Files</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground">
                  No products yet. Add your first one.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="border-t align-middle">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-secondary">
                        {p.thumbnail_url && (
                          <Image
                            src={p.thumbnail_url}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{p.title}</p>
                        <p className="text-xs text-muted-foreground">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    {p.is_free ? (
                      <Badge variant="accent">Free</Badge>
                    ) : (
                      priceLabel(p)
                    )}
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => togglePublished(p)}
                      disabled={busyId === p.id}
                      className="disabled:opacity-50"
                      title="Toggle published"
                    >
                      <Badge variant={p.is_published ? "accent" : "outline"}>
                        {p.is_published ? "Published" : "Draft"}
                      </Badge>
                    </button>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">
                    {p.file_path ? "✓ deliverable" : "— no file"}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditing(p)}
                        title="Edit"
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(p)}
                        disabled={busyId === p.id}
                        title="Delete"
                      >
                        {busyId === p.id ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <Trash2 />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {(creating || editing) && (
        <Modal
          title={creating ? "Add product" : "Edit product"}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        >
          <ProductForm product={editing} onSaved={onSaved} />
        </Modal>
      )}
    </section>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  // Lock background scroll while the modal is open.
  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Fixed height (capped at 85vh); header stays put, body scrolls inside. */}
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b p-5">
          <h3 className="text-lg font-semibold">{title}</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X />
          </Button>
        </div>
        <div className="admin-scroll flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
