import { createServiceClient } from "@/lib/supabase/server";
import { siteConfig, type SocialKey, type SocialLink } from "@/lib/site-config";

/**
 * Runtime-editable site settings, persisted in the `site_settings` singleton
 * row. Only social link overrides (href + enabled per platform) are stored;
 * everything merges onto the defaults in `site-config.ts` so a fresh DB (or a
 * newly added platform) still renders sensibly.
 */

const SETTINGS_ID = "site";

/** Per-platform override stored in the DB. */
export type SocialOverride = { href?: string; enabled?: boolean };
export type SocialOverrides = Partial<Record<SocialKey, SocialOverride>>;

/**
 * Load the effective social links: defaults from `site-config` with any saved
 * href/enabled overrides applied. Never throws — falls back to defaults if the
 * table is missing or the query fails, so the storefront keeps rendering.
 */
export async function getSocialLinks(): Promise<SocialLink[]> {
  const overrides = await loadOverrides();
  return applyOverrides(overrides);
}

/** Raw overrides map, for the admin editor to seed its form. */
export async function getSocialOverrides(): Promise<SocialOverrides> {
  return loadOverrides();
}

/** Merge overrides onto the default social links. */
export function applyOverrides(overrides: SocialOverrides): SocialLink[] {
  return siteConfig.socials.map((s) => {
    const o = overrides[s.key];
    return {
      ...s,
      href: o?.href ?? s.href,
      enabled: o?.enabled ?? s.enabled,
    };
  });
}

async function loadOverrides(): Promise<SocialOverrides> {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("socials")
      .eq("id", SETTINGS_ID)
      .maybeSingle();
    if (error || !data?.socials) return {};
    return data.socials as SocialOverrides;
  } catch {
    return {};
  }
}

/**
 * Persist social overrides. Validates that each key is a known platform and
 * that hrefs look like a URL or mailto. Returns the saved overrides.
 */
export async function saveSocialOverrides(
  input: SocialOverrides
): Promise<SocialOverrides> {
  const validKeys = new Set<SocialKey>(siteConfig.socials.map((s) => s.key));
  const clean: SocialOverrides = {};

  for (const [key, value] of Object.entries(input)) {
    if (!validKeys.has(key as SocialKey)) continue;
    const href = typeof value?.href === "string" ? value.href.trim() : "";
    if (href && !isValidHref(href)) {
      throw new Error(`Invalid URL for ${key}: enter a full https:// or mailto: link.`);
    }
    clean[key as SocialKey] = {
      href,
      enabled: Boolean(value?.enabled),
    };
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("site_settings")
    .upsert(
      { id: SETTINGS_ID, socials: clean, updated_at: new Date().toISOString() },
      { onConflict: "id" }
    );
  if (error) throw new Error(`Could not save settings: ${error.message}`);
  return clean;
}

function isValidHref(href: string): boolean {
  if (href.startsWith("mailto:")) return href.length > "mailto:".length;
  try {
    const u = new URL(href);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
