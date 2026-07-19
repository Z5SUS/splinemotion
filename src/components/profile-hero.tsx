import Image from "next/image";
import {
  BadgeCheck,
  Globe,
  Instagram,
  Mail,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { siteConfig, type SocialIcon, type SocialLink } from "@/lib/site-config";

/** Discord isn't in this lucide version, so ship a small inline brand glyph. */
function Discord({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.317 4.369A19.79 19.79 0 0 0 15.885 3c-.212.38-.46.892-.63 1.297a18.27 18.27 0 0 0-5.51 0A12.6 12.6 0 0 0 9.11 3a19.7 19.7 0 0 0-4.435 1.37C1.86 8.59 1.096 12.7 1.478 16.75a19.9 19.9 0 0 0 6.032 3.06c.487-.664.92-1.37 1.293-2.111a12.9 12.9 0 0 1-2.037-.977c.171-.126.338-.257.5-.392a14.2 14.2 0 0 0 12.07 0c.164.14.331.271.5.392-.65.383-1.334.71-2.04.978.373.74.805 1.446 1.292 2.11a19.86 19.86 0 0 0 6.035-3.06c.448-4.686-.766-8.759-3.206-12.381zM8.68 14.257c-1.183 0-2.157-1.085-2.157-2.42 0-1.334.955-2.42 2.157-2.42 1.21 0 2.176 1.096 2.157 2.42 0 1.335-.955 2.42-2.157 2.42zm6.64 0c-1.183 0-2.157-1.085-2.157-2.42 0-1.334.955-2.42 2.157-2.42 1.21 0 2.176 1.096 2.157 2.42 0 1.335-.947 2.42-2.157 2.42z" />
    </svg>
  );
}

const ICONS: Record<SocialIcon, LucideIcon | typeof Discord> = {
  instagram: Instagram,
  youtube: Youtube,
  twitter: Twitter,
  discord: Discord,
  mail: Mail,
  globe: Globe,
};

/**
 * Link-in-bio style profile header: avatar, handle, bio, social buttons — all
 * inside a card. Sits at the top of the home page above the product grid.
 * `socials` defaults to the static config but is normally passed the
 * runtime-resolved links (with admin overrides applied).
 */
export function ProfileHero({
  socials: socialsInput = siteConfig.socials,
}: {
  socials?: readonly SocialLink[];
}) {
  const socials = socialsInput.filter((s) => s.enabled && s.href);

  return (
    <section className="container flex flex-col items-center pt-14 pb-10 text-center sm:pt-20">
      <div className="relative">
        <div className="relative h-24 w-24 overflow-hidden rounded-full ring-4 ring-background shadow-lg sm:h-28 sm:w-28">
          <Image
            src="/logo.jpg"
            alt={siteConfig.name}
            fill
            sizes="112px"
            className="object-cover"
            priority
          />
        </div>
        <span
          className="absolute -bottom-0.5 -right-0.5 rounded-full bg-background p-0.5"
          title="Verified creator"
        >
          <BadgeCheck className="h-6 w-6 fill-accent text-accent-foreground" />
        </span>
      </div>

      <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
        {siteConfig.name}
      </h1>
      <p className="mt-0.5 text-sm text-muted-foreground">{siteConfig.handle}</p>

      <p className="mt-4 max-w-[15rem] text-pretty text-[15px] leading-relaxed text-muted-foreground sm:max-w-md">
        {siteConfig.bio}
      </p>

      {socials.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {socials.map((s) => {
            const Icon = ICONS[s.icon];
            const external = s.href.startsWith("http");
            return (
              <a
                key={s.key}
                href={s.href}
                aria-label={s.label}
                {...(external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-background transition-opacity hover:opacity-80"
              >
                <Icon className="h-5 w-5" />
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
