/**
 * Storefront profile + link-in-bio config.
 *
 * This is the single place to edit the creator handle, bio, and the social /
 * external links that appear on the home page. Swap the `href` values for real
 * profiles when they're ready — empty strings hide a link.
 */

export type SocialLink = {
  label: string;
  href: string;
  /** lucide-react icon name resolved in the profile hero. */
  icon: "instagram" | "youtube" | "twitter" | "mail" | "globe";
};

export const siteConfig = {
  name: "Spline Motion",
  handle: "@splinemotion",
  bio: "Project files, transitions & sound design for editors.",
  socials: [
    {
      label: "Instagram",
      href: "https://instagram.com/splinemotion",
      icon: "instagram",
    },
    {
      label: "YouTube",
      href: "https://youtube.com/@splinemotion",
      icon: "youtube",
    },
    {
      label: "Contact",
      href: "mailto:hello@splinemotion.com",
      icon: "mail",
    },
  ] satisfies SocialLink[],
} as const;
