# Spline Motion — Progress

Link-in-bio digital-goods storefront (Next.js 15, Supabase, Zustand cart).

## Completed

- **#6 — Schema: `is_free` column.** `supabase/schema.sql` has `is_free boolean` on
  `products` (plus idempotent backfill), RLS (anon reads published only), and both
  storage buckets (`previews` public, `files` private).
- **#7 — Admin auth: password gate.** HMAC-signed session cookie (`admin-auth.ts`),
  `require-admin.ts` guard, login/logout routes, `/admin/login` page.
- **#8 — Admin product APIs + storage upload.** CRUD routes under
  `/api/admin/products`, multipart upload to storage via `admin-products.ts`
  (validation + public/private bucket routing).
- **#9 — Admin UI: product management.** `/admin` add/edit/delete with file uploads.
- **#10 — Free/paid checkout flow.** `priceLabel` shows "Free" across product card,
  detail page, cart sheet, and checkout; button reads "Get for free" and hint copy
  adapts when total is 0. Server re-prices cart from DB (client prices untrusted).
- **#11 — Home: link-in-bio redesign.** New `ProfileHero` (avatar, handle, bio,
  social buttons, trust chips) driven by `lib/site-config.ts`; product grid is now
  "Shop the drops"; FAQ narrowed/centered.

- **#12 — Wire real media + seed.** DONE and verified: `scripts/seed.ts` uploads the
  5 local thumbnails (`Assets/Videos/Thumbnails`) to the `previews` bucket and seeds
  5 products (4 paid + 1 free `starter-transitions-free`) with the real Cloudinary
  preview videos from `Assets/Videos/Links.txt`. Verified via REST — new rows have
  Supabase thumbnails + Cloudinary videos.
  - Stale rows removed: `scripts/delete-stale.ts` (npm run delete-stale) deleted
    `liquid-shapes` and `lofi-ui-sfx`. Store is now fully on real media. #12 closed.

## In progress

- **#13 — Verify: build + smoke test.** `npm run build` passes clean (14 routes, no
  type/lint errors). Added `scripts/smoke-free-checkout.ts` (npm run smoke:free) — a
  repeatable end-to-end test of the free-checkout path: finds the free product, POSTs
  `/api/checkout`, confirms the order is paid with amount 0, pulls links from
  `/api/orders/[id]`, and hits the download route. It rewrites the link host to the
  server under test (server builds links from `NEXT_PUBLIC_SITE_URL`, defaults to
  :3000) and classifies 302 = delivered, 404 = deliverable missing.
  - Result: checkout → order → tokens → links all healthy. Download returns 404
    because the free product's `file_path` is still the seed placeholder
    (`samples/starter-transitions-free.zip`) — no real deliverable in the private
    `files` bucket yet.
  - Gotcha found: a stale `.next` cache made `npm start` throw 500 on `/`
    (`Cannot find module './vendor-chunks/tailwind-merge.js'`). Fix: `rm -rf .next`
    then rebuild. Home renders HTTP 200 after a clean build.
  - **2026-07-18 clean-rebuild verification (live on :3000):** removed `.next`,
    rebuilt clean (14 routes), started `next start`. Verified live: `/` → 200,
    `/checkout` → 200, `/p/starter-transitions-free` → 200. `/admin` + `/admin/login`
    → 307 (expected — middleware rewrites admin to the `admin.` subdomain, so plain
    `localhost/admin` redirects). `smoke:free` re-run: checkout/order/links healthy,
    download still 404 (deliverable upload pending). Note: a stale server was already
    on :3000 serving 500s; killed it and started the freshly-built one.

- **#14 — Home copy + video-code search.** DONE (2026-07-18). Build passes clean
  (11 routes, no type/lint errors).
  1. Removed the "Instant delivery / Lifetime downloads / Royalty-free license"
     trust chips — dropped `highlights` from `lib/site-config.ts` and the block
     that rendered them in `components/profile-hero.tsx`.
  2. Shortened the bio to "Project files, transitions & sound design for editors."
     in `lib/site-config.ts`.
  3. Added an optional per-product `video_code`:
     - `products.video_code text` column + backfill + `products_video_code_idx`
       in `supabase/schema.sql`; `video_code` on the `Product` type.
     - Wired through admin create/edit (POST + PATCH APIs, new field in
       `product-form.tsx`) and seeded codes SM-100..SM-104 in `scripts/seed.ts`.
     - Compact search box in `components/product-grid.tsx` (client): matches on
       `video_code` first, falls back to title; combines with the category pills.
     - Surfaced the code in the detail-page spec grid (`app/p/[slug]/page.tsx`).
  - **DB migration pending:** the live Supabase DB needs the `video_code` ALTER
    from `schema.sql` run before search returns matches / seed re-run works. Until
    then `select("*")` just omits the column (search still runs, matches on title).

## v2.4 (2026-07-19) — DONE. Build passes clean (14 routes, no type/lint errors).

Admin page (`v2.md`):
1. **Fixed sidebar.** `admin-shell.tsx` — the whole shell is `md:h-screen
   md:overflow-hidden`, the `<aside>` is `md:h-screen`, and only `<main>`
   scrolls (`md:overflow-y-auto`). Sidebar no longer scrolls with the page.
2. **Nav is Profile / Customers / Products.** Dropped the Dashboard section and
   the orders/transactions table entirely. Default active section is Products.
   `admin/page.tsx` now just loads products + social overrides and passes three
   slots to `AdminShell`.
3. **Customers tab.** New `GET/DELETE /api/admin/customers` (derives unique
   customers from `orders`; delete removes all of a customer's orders, which
   cascades order_items + download_tokens). New
   `components/admin/customers-manager.tsx` lists email / #orders / spent / last
   order with a delete button + confirm.
4. **Fixed-height modal with inner scroll.** `products-manager.tsx` Modal is now
   a flex column, `max-h-[85vh]`, fixed header, body is
   `admin-scroll flex-1 overflow-y-auto`. Locks body scroll while open. Added a
   thin custom scrollbar utility `.admin-scroll` in `globals.css` (Firefox
   `scrollbar-width: thin` + WebKit 6px thumb using `--border`).
5. **Category dropdown.** New `CategorySelect` in `product-form.tsx` — a native
   `<select>` of presets (AE Project File → `ae_project`, SFX Pack → `sfx_pack`),
   preserves any pre-existing custom value on edit, and an "Add new category"
   button that swaps to a text input. Emits via a hidden `category` field so the
   API contract is unchanged.

## v2.3 (2026-07-19) — DONE. Build passes clean (13 routes, no type/lint errors).

## v2.3 (2026-07-19) — DONE. Build passes clean (13 routes, no type/lint errors).

From `v2.md`:
Home:
1. **Centered tick state.** `add-to-cart-button.tsx` now applies the trailing
   padding/gap only when there's trailing content (label or `+`). Icon-only +
   in-cart (just the check circle) keeps symmetric `p-*`, so the circle no longer
   looks bigger/off-center on the right.
2. **Fully clickable card.** `product-card.tsx` uses an absolutely-positioned
   stretched `<Link>` (z-0) over the whole card; the favorite button and
   add-to-cart sit at `z-10` above it. Removed the title's `hover:underline`
   (title is no longer its own link).
Product page (`app/p/[slug]/page.tsx`):
1. **Sticky purchase bar** fixed to the bottom (`fixed inset-x-0 bottom-0`,
   backdrop blur) with price + add-to-cart + new **Buy now** button. `main` has
   `pb-28` to clear it. Removed the old in-flow purchase card.
2. **Recommendations** — new `getRecommendedProducts()` in `lib/products.ts`
   (same-category first, then fill to 3, excludes self, never throws). Rendered
   as a "You might also like" grid of `ProductCard`s below the detail.
3. **Specs above description** — the Category/Format/File size `<dl>` now sits
   between the title and the description.

New: `components/buy-now-button.tsx` — adds to cart then routes to `/checkout`.

## v2.2 (2026-07-19) — DONE. Build passes clean (13 routes, no type/lint errors).

More UI tweaks:
1. **Narrower bio on mobile.** `profile-hero.tsx` bio is `max-w-[15rem]` on
   mobile, widening to `sm:max-w-md` — so "Project files, transitions & sound
   design for editors." wraps tighter on small screens.
2. **Product-card hover → image zoom, no video.** `product-card.tsx` dropped the
   hover-play `<video>` (and its refs/handlers); the thumbnail now
   `group-hover:scale-105` with a smooth transform transition. `video_preview_url`
   is still used on the detail page, just not on the grid card.
3. **Duotone add-to-cart button.** Rewrote `add-to-cart-button.tsx` as a pill
   with a filled-purple (`bg-accent`) circle holding the cart icon on the left
   and a `+` on the right; in-cart state swaps to a check + muted circle. Custom
   `sm`/`default`/`lg` sizing (no longer wraps the shared `Button`). Removed the
   now-redundant `px-3` override on the product card usage.

## v2.1 (2026-07-19) — DONE. Build passes clean (13 routes, no type/lint errors).

Follow-up tweaks from `v2.md`:
1. **Reverted the profile card** in `profile-hero.tsx` — back to the plain
   centered hero (no card wrapper). Social icon buttons now use
   `bg-foreground text-background`, so they render a dark fill in light theme
   and a light fill in dark theme automatically (hover dims via opacity).
2. **Fixed double-X in search.** `product-grid.tsx` search `Input` was
   `type="search"`, which renders the browser's native clear button on top of
   our custom one → two X icons. Switched to `type="text"`; the custom clear
   button stays.
3. **Add-to-cart `+`.** `add-to-cart-button.tsx` shows a shopping-cart icon with
   a small `+` beside it (when not yet in cart); still swaps to `Check` /
   "In cart" once added.

## v2 (2026-07-19) — DONE. Build passes clean (13 routes, no type/lint errors).

Worked through `v2.md`:
1. **Profile card.** `profile-hero.tsx` now wraps avatar / name / handle / bio /
   socials in a centered `max-w-md` card (border + `bg-card` + shadow); the
   social buttons sit on `bg-background` for contrast inside the card.
2. **Removed the "Shop the drops / instant download" block** from `page.tsx`
   (the product grid now leads directly).
3. **Broadened search.** `product-grid.tsx` matches video code, title, OR any
   keyword in the description. Placeholder/aria updated to "name, keyword, or
   code".
4. **Cart icon.** `add-to-cart-button.tsx` uses `ShoppingCart` (was `Plus`);
   still swaps to `Check` when the item is in the cart.
5. **One-line description** on product cards (`line-clamp-1`, was `line-clamp-2`).
6. **Discord + admin redesign with Profile editor:**
   - Discord added to `siteConfig.socials`. Lucide 0.474 dropped brand icons, so
     `profile-hero.tsx` ships a small inline Discord SVG; `SocialIcon`/`SocialKey`
     types added in `site-config.ts` and links now carry `key` + `enabled`.
   - **Runtime-editable socials** persisted in a new `site_settings` singleton
     table (`supabase/schema.sql`: `socials jsonb`, RLS on, service-role only).
     `lib/site-settings.ts` loads overrides and merges them onto the defaults
     (never throws — falls back to defaults). `getSocialLinks()` feeds the home
     page; `getSocialOverrides()` seeds the editor.
   - New API `app/api/admin/settings/route.ts` (GET current overrides, PUT to
     save; validates each href is http(s)/mailto and each key is known).
   - Admin redesigned with a **left sidebar** (`components/admin/admin-shell.tsx`)
     — Dashboard + Profile sections, logout moved into the sidebar. Dashboard
     content unchanged, just relocated into a slot. New
     `components/admin/profile-settings.tsx` edits each link's URL and toggles it
     on/off, saving via the settings API.

**DB migration pending (live Supabase):** run the updated `schema.sql` so the
`site_settings` table exists before the Profile editor can save / the home page
reads overrides. Until then `getSocialOverrides` returns `{}` and the storefront
shows the defaults (incl. Discord) — no error.

## To do

- **Upload the free product's deliverable** to the private `files` bucket via the
  admin panel (or point `file_path` at a real object) so `smoke:free` goes fully
  green (302 on download).
- **#13 remaining manual checks:** product detail page, paid checkout with dev-pay,
  admin login + add/edit/delete. (Home render + free-checkout API path now covered.)
- Consider setting `NEXT_PUBLIC_SITE_URL` in `.env.local` so generated download/
  email links match the running host instead of defaulting to :3000.
