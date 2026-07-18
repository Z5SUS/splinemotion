import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * GET /api/orders/[id]
 * Returns paid-order details + download links for the success page.
 * Only paid orders expose links.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServiceClient();

  const { data: order } = await supabase
    .from("orders")
    .select("id, email, status, amount, created_at")
    .eq("id", id)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.status !== "paid") {
    return NextResponse.json({ order, links: [] });
  }

  const { data: tokens } = await supabase
    .from("download_tokens")
    .select("token, product_id")
    .eq("order_id", id);

  const { data: items } = await supabase
    .from("order_items")
    .select("product_id, title, price")
    .eq("order_id", id);

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const links = (tokens ?? []).map((t) => {
    const item = items?.find((i) => i.product_id === t.product_id);
    return {
      title: item?.title ?? "Download",
      price: item?.price ?? 0,
      url: `${site}/api/download/${t.token}`,
    };
  });

  return NextResponse.json({ order, links });
}
