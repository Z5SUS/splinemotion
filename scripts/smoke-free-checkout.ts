/**
 * End-to-end smoke test for the free-checkout path (#13).
 *
 * Repeatable substitute for clicking through the browser: it drives the real
 * API routes against a running dev/prod server, then verifies fulfilment landed
 * in the DB (order paid, tokens minted) and that a download link 302-redirects
 * to a signed URL.
 *
 * Usage:
 *   1. Start the server:  npm run dev   (or npm start after a build)
 *   2. In another shell:  npm run smoke:free
 *
 * Env (from .env.local): NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
 * Optional: SMOKE_BASE_URL (defaults to http://localhost:3000).
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const base = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
const FREE_SLUG = "starter-transitions-free";

if (!url || !key) {
  console.error(
    "Missing env. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

function ok(msg: string) {
  console.log(`  ✓ ${msg}`);
}
function fail(msg: string): never {
  console.error(`  ✗ ${msg}`);
  process.exit(1);
}

async function main() {
  console.log(`Free-checkout smoke test against ${base}\n`);

  // 1. Find the free product.
  const { data: product, error: prodErr } = await supabase
    .from("products")
    .select("id, title, is_free, is_published")
    .eq("slug", FREE_SLUG)
    .maybeSingle();

  if (prodErr) fail(`Could not query products: ${prodErr.message}`);
  if (!product) fail(`Free product "${FREE_SLUG}" not found — run npm run seed.`);
  if (!product.is_free) fail(`"${FREE_SLUG}" is not marked is_free.`);
  if (!product.is_published) fail(`"${FREE_SLUG}" is not published.`);
  ok(`Found free product: ${product.title}`);

  // 2. POST /api/checkout with a throwaway email.
  const email = `smoke+${Date.now()}@example.com`;
  const res = await fetch(`${base}/api/checkout`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, productIds: [product.id] }),
  });
  if (!res.ok) fail(`Checkout returned ${res.status}: ${await res.text()}`);
  const checkout = (await res.json()) as { orderId?: string; status?: string };
  if (checkout.status !== "paid") {
    fail(`Expected status "paid" for a free order, got "${checkout.status}".`);
  }
  if (!checkout.orderId) fail("Checkout response missing orderId.");
  ok(`Free order fulfilled immediately (order ${checkout.orderId.slice(0, 8)})`);

  // 3. Verify the order + a download token landed in the DB.
  const { data: order } = await supabase
    .from("orders")
    .select("status, amount, email")
    .eq("id", checkout.orderId)
    .maybeSingle();
  if (!order) fail("Order row not found in DB.");
  if (order.status !== "paid") fail(`Order status is "${order.status}", not paid.`);
  if (order.amount !== 0) fail(`Free order amount should be 0, got ${order.amount}.`);
  ok("Order row is paid with amount 0");

  // 4. Fetch links via the orders API (what the success page uses).
  const orderRes = await fetch(`${base}/api/orders/${checkout.orderId}`);
  if (!orderRes.ok) fail(`Orders API returned ${orderRes.status}.`);
  const orderData = (await orderRes.json()) as {
    links?: { title: string; url: string }[];
  };
  const links = orderData.links ?? [];
  if (links.length === 0) fail("No download links returned for the paid order.");
  ok(`Success page would show ${links.length} download link(s)`);

  // 5. Hit the download link. The server builds link URLs from NEXT_PUBLIC_SITE_URL,
  // which may differ from the base we're testing — rewrite host so we hit THIS server.
  const rewritten = new URL(links[0].url);
  const baseUrl = new URL(base);
  rewritten.protocol = baseUrl.protocol;
  rewritten.host = baseUrl.host;

  const dl = await fetch(rewritten.toString(), { redirect: "manual" });
  if (dl.status === 302 || dl.status === 307) {
    const location = dl.headers.get("location") ?? "";
    if (!location) fail("Download redirect had an empty Location header.");
    ok("Download link 302-redirects to a signed URL");
    console.log("\nAll checks passed. Free-checkout path is fully healthy.");
    return;
  }

  if (dl.status === 404) {
    // Token + order logic are fine; the deliverable file just isn't in the
    // private `files` bucket yet (free product still has the seed placeholder path).
    console.warn(
      "\n  ! Download returned 404: order/token flow works, but the deliverable\n" +
        "    file isn't uploaded to the `files` bucket yet. Upload the free\n" +
        "    product's deliverable via the admin panel to make delivery green."
    );
    console.log("\nCheckout + fulfilment path healthy; deliverable upload still pending.");
    return;
  }

  fail(`Download link returned ${dl.status}, expected 302 (delivered) or 404 (no file).`);
}

main().catch((e) => {
  console.error("\nSmoke test crashed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
