import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SuccessDownloads } from "@/components/success-downloads";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Order confirmed" };

export default function SuccessPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="container flex-1 py-10">
        <Suspense
          fallback={
            <div className="mx-auto max-w-lg space-y-4">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          }
        >
          <SuccessDownloads />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
