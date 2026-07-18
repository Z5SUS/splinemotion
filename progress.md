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

## To do

- **Upload the free product's deliverable** to the private `files` bucket via the
  admin panel (or point `file_path` at a real object) so `smoke:free` goes fully
  green (302 on download).
- **#13 remaining manual checks:** product detail page, paid checkout with dev-pay,
  admin login + add/edit/delete. (Home render + free-checkout API path now covered.)
- Consider setting `NEXT_PUBLIC_SITE_URL` in `.env.local` so generated download/
  email links match the running host instead of defaulting to :3000.
