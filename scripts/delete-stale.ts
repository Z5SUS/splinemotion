/**
 * One-off cleanup: remove the two stale products left from the very first seed.
 *
 * `liquid-shapes` and `lofi-ui-sfx` still point at Unsplash / sample-video media.
 * Everything else in the store is on real media (see scripts/seed.ts), so we drop
 * these two to keep the storefront consistent.
 *
 * Usage:  npm run delete-stale
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "Missing env. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false },
});

const STALE_SLUGS = ["liquid-shapes", "lofi-ui-sfx"];

async function main() {
  // Show what we're about to remove first, so the log is auditable.
  const { data: found, error: findErr } = await supabase
    .from("products")
    .select("id, slug, title")
    .in("slug", STALE_SLUGS);

  if (findErr) {
    console.error("Lookup failed:", findErr.message);
    process.exit(1);
  }

  if (!found || found.length === 0) {
    console.log("No stale rows found — nothing to delete. Already clean.");
    return;
  }

  console.log(`Deleting ${found.length} stale product(s):`);
  for (const row of found) console.log(`  - ${row.slug} (${row.title})`);

  const { error: delErr } = await supabase
    .from("products")
    .delete()
    .in("slug", STALE_SLUGS);

  if (delErr) {
    console.error("Delete failed:", delErr.message);
    process.exit(1);
  }

  console.log("Done. Store is now fully on real media.");
}

main();
