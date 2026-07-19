import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";

export type Customer = {
  email: string;
  orders: number;
  spent: number; // paise, paid orders only
  last_order: string;
};

/** GET /api/admin/customers — unique customers derived from orders. */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("orders")
    .select("email, status, amount, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const byEmail = new Map<string, Customer>();
  for (const o of data ?? []) {
    const existing = byEmail.get(o.email);
    if (existing) {
      existing.orders += 1;
      if (o.status === "paid") existing.spent += o.amount;
    } else {
      byEmail.set(o.email, {
        email: o.email,
        orders: 1,
        spent: o.status === "paid" ? o.amount : 0,
        last_order: o.created_at,
      });
    }
  }

  return NextResponse.json({ customers: Array.from(byEmail.values()) });
}

/**
 * DELETE /api/admin/customers?email=...
 * Removes the customer by deleting all their orders. order_items and
 * download_tokens cascade on order delete (see schema).
 */
export async function DELETE(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const email = req.nextUrl.searchParams.get("email")?.trim();
  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase.from("orders").delete().eq("email", email);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
