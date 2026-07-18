/**
 * Applies supabase/schema.sql to your Postgres database directly — no SQL editor needed.
 *
 * Usage:
 *   npm run db:setup
 *
 * Reads the connection string from (in order):
 *   1. DATABASE_URL environment variable
 *   2. DATABASE_URL in .env.local
 *
 * Get it from Supabase → Settings → Database → Connection string (URI).
 * Use the "Session" pooler or direct connection; include your password.
 *
 * The schema is idempotent, so this is safe to re-run.
 */
import { readFileSync } from "fs";
import { join } from "path";
import { Client } from "pg";
import { config } from "dotenv";

config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error(
    "Missing DATABASE_URL. Add it to .env.local or pass it inline:\n" +
      '  $env:DATABASE_URL="postgresql://..."; npm run db:setup'
  );
  process.exit(1);
}

async function main() {
  const schemaPath = join(process.cwd(), "supabase", "schema.sql");
  const sql = readFileSync(schemaPath, "utf8");

  // Supabase requires SSL; the cert chain isn't always local, so don't reject.
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  console.log("Connecting to database...");
  await client.connect();

  console.log("Applying schema.sql...");
  try {
    await client.query(sql);
    console.log("✓ Schema applied (tables, RLS policies, storage buckets).");
  } catch (err) {
    console.error("Schema failed:", (err as Error).message);
    await client.end();
    process.exit(1);
  }

  await client.end();
  console.log("\nDone. Next: run `npm run seed` to add sample products.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
