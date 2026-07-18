import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="container flex-1 py-10">
        <h1 className="mb-8 text-2xl font-semibold tracking-tight">Checkout</h1>
        <CheckoutForm />
      </main>
      <SiteFooter />
    </div>
  );
}
