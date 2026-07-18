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
import { siteConfig, type SocialLink } from "@/lib/site-config";

const ICONS: Record<SocialLink["icon"], LucideIcon> = {
  instagram: Instagram,
  youtube: Youtube,
  twitter: Twitter,
  mail: Mail,
  globe: Globe,
};

/**
 * Link-in-bio style profile header: avatar, handle, bio, social buttons.
 * Sits at the top of the home page above the product grid.
 */
export function ProfileHero() {
  const socials = siteConfig.socials.filter((s) => s.href);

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

      <p className="mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-muted-foreground">
        {siteConfig.bio}
      </p>

      {socials.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {socials.map((s) => {
            const Icon = ICONS[s.icon];
            const external = s.href.startsWith("http");
            return (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                {...(external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="flex h-11 w-11 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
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
