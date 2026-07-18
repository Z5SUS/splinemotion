import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { createDownloadTokens } from "@/lib/download";
import { sendOrderEmail } from "@/lib/email";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/checkout
 * Body: { email: string, productIds: string[] }
 *
 * Server re-prices the cart from the DB (client prices are never trusted),
 * creates a pending order, and — when dev-pay is enabled — completes it:
 * marks paid, mints download tokens, emails links.
 *
 * When real payments land, this returns the pending order id and the client
 * hands off to the provider; a webhook then flips status to "paid".
 */
export async function POST(req: NextRequest) {
  let body: { email?: string; productIds?: string[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const productIds = Array.from(new Set(body.productIds ?? []));

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }
  if (productIds.length === 0) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const supabase = createServiceClient();

  // Re-price from the DB — only published products count.
  const { data: products, error: prodErr } = await supabase
    .from("products")
    .select("id, title, price, is_free")
    .in("id", productIds)
    .eq("is_published", true);

  if (prodErr) {
    return NextResponse.json({ error: "Could not price cart." }, { status: 500 });
  }
  if (!products || products.length === 0) {
    return NextResponse.json(
      { error: "No purchasable items in cart." },
      { status: 400 }
    );
  }

  // Free items contribute 0, regardless of any stored price.
  const amount = products.reduce(
    (sum, p) => sum + (p.is_free ? 0 : p.price),
    0
  );
  const devPay = process.env.NEXT_PUBLIC_ENABLE_DEV_PAY === "true";
  // An all-free cart (total 0) skips payment entirely and fulfils now.
  const isFreeOrder = amount === 0;

  // Create the order (pending).
  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      email,
      amount,
      status: "pending",
      provider: isFreeOrder ? "dev" : devPay ? "dev" : "razorpay",
    })
    .select("id")
    .single();

  if (orderErr || !order) {
    return NextResponse.json(
      { error: "Could not create order." },
      { status: 500 }
    );
  }

  // Snapshot line items (free items snapshot at 0).
  const { error: itemsErr } = await supabase.from("order_items").insert(
    products.map((p) => ({
      order_id: order.id,
      product_id: p.id,
      price: p.is_free ? 0 : p.price,
      title: p.title,
    }))
  );
  if (itemsErr) {
    return NextResponse.json(
      { error: "Could not save order items." },
      { status: 500 }
    );
  }

  if (!isFreeOrder && !devPay) {
    // Paid cart, real payments enabled: hand the pending order back to the
    // client to complete payment; a webhook flips status to "paid".
    return NextResponse.json({ orderId: order.id, status: "pending" });
  }

  // --- Fulfil immediately: free order, or dev-pay faking a paid order. ---
  const providerRef = isFreeOrder
    ? `free_${order.id.slice(0, 8)}`
    : `dev_${order.id.slice(0, 8)}`;
  await supabase
    .from("orders")
    .update({ status: "paid", provider_ref: providerRef })
    .eq("id", order.id);

  const tokens = await createDownloadTokens(
    order.id,
    products.map((p) => p.id)
  );

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const links = tokens.map((t) => {
    const product = products.find((p) => p.id === t.productId)!;
    return {
      title: product.title,
      url: `${site}/api/download/${t.token}`,
    };
  });

  try {
    await sendOrderEmail(email, order.id, links);
  } catch (e) {
    // Don't fail the purchase if email hiccups — links show on success page.
    console.error("[checkout] email send failed:", e);
  }

  return NextResponse.json({ orderId: order.id, status: "paid" });
}
