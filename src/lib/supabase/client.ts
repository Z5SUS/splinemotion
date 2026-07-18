import { createClient } from "@supabase/supabase-js";

/**
 * Browser-safe Supabase client. Uses the anon key and is subject to RLS.
 * Only reads published products via the public policy.
 */
export function createBrowserClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
