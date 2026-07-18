import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/60">
      <div className="container flex flex-col items-center justify-between gap-4 py-10 text-sm text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} Spline Motion. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <Link href="/#faq" className="transition-colors hover:text-foreground">
            FAQ
          </Link>
          <a
            href="mailto:hello@splinemotion.com"
            className="transition-colors hover:text-foreground"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
