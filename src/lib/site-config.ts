/**
 * Storefront profile + link-in-bio config.
 *
 * The creator handle, bio, and the default social / external links live here.
 * Social link URLs and their on/off state can be overridden at runtime from the
 * admin Profile editor (persisted in the `site_settings` table) — see
 * `lib/site-settings.ts`. The list below defines the platforms that exist and
 * their fallback hrefs when nothing has been saved yet.
 */

/** Icon keys resolved to components in the profile hero. */
export type SocialIcon =
  | "instagram"
  | "youtube"
  | "twitter"
  | "discord"
  | "mail"
  | "globe";

/** Stable identifier for a social platform (also the settings JSON key). */
export type SocialKey =
  | "instagram"
  | "youtube"
  | "discord"
  | "contact";

export type SocialLink = {
  key: SocialKey;
  label: string;
  href: string;
  icon: SocialIcon;
  enabled: boolean;
};

export const siteConfig = {
  name: "Spline Motion",
  handle: "@splinemotion",
  bio: "Project files, transitions & sound design for editors.",
  /**
   * Default social links. Order here is the display order. `href` and
   * `enabled` are overridable per-platform from the admin Profile editor.
   */
  socials: [
    {
      key: "instagram",
      label: "Instagram",
      href: "https://instagram.com/splinemotion",
      icon: "instagram",
      enabled: true,
    },
    {
      key: "youtube",
      label: "YouTube",
      href: "https://youtube.com/@splinemotion",
      icon: "youtube",
      enabled: true,
    },
    {
      key: "discord",
      label: "Discord",
      href: "https://discord.gg/splinemotion",
      icon: "discord",
      enabled: true,
    },
    {
      key: "contact",
      label: "Contact",
      href: "mailto:hello@splinemotion.com",
      icon: "mail",
      enabled: true,
    },
  ] satisfies SocialLink[],
} as const;
