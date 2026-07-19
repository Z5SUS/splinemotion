"use client";

import * as React from "react";
import { Package, UserCog, Users } from "lucide-react";
import { AdminLogout } from "@/components/admin/admin-logout";
import { cn } from "@/lib/utils";

type SectionId = "profile" | "customers" | "products";

const NAV: { id: SectionId; label: string; icon: typeof Package }[] = [
  { id: "profile", label: "Profile", icon: UserCog },
  { id: "customers", label: "Customers", icon: Users },
  { id: "products", label: "Products", icon: Package },
];

/**
 * Admin layout with a left sidebar. Sections are passed in as slots; the sidebar
 * toggles which one is visible without a round trip. On desktop the sidebar is
 * fixed to the viewport height and only the main content scrolls.
 */
export function AdminShell({
  profile,
  customers,
  products,
}: {
  profile: React.ReactNode;
  customers: React.ReactNode;
  products: React.ReactNode;
}) {
  const [active, setActive] = React.useState<SectionId>("products");

  return (
    <div className="flex min-h-screen flex-col md:h-screen md:flex-row md:overflow-hidden">
      <aside className="border-b bg-card md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex h-full flex-col p-4 md:p-5">
          <div className="mb-6 px-1">
            <p className="text-sm font-semibold tracking-tight">Spline Motion</p>
            <p className="text-xs text-muted-foreground">Admin</p>
          </div>

          <nav className="flex gap-1 md:flex-col">
            {NAV.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors md:flex-none",
                    isActive
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 md:mt-auto md:pt-6">
            <AdminLogout />
          </div>
        </div>
      </aside>

      <main className="flex-1 px-5 py-8 md:overflow-y-auto md:px-10">
        <div className={active === "profile" ? undefined : "hidden"}>
          {profile}
        </div>
        <div className={active === "customers" ? undefined : "hidden"}>
          {customers}
        </div>
        <div className={active === "products" ? undefined : "hidden"}>
          {products}
        </div>
      </main>
    </div>
  );
}
