# Spline Motion

A storefront for selling digital motion assets — After Effects project files, transitions, and SFX packs. Buy once, download instantly. Built with Next.js 15 (App Router), Tailwind, Supabase, and Resend.

## Features

- Storefront with category filtering, hover-to-play video previews, and product pages
- Cart with a slide-over drawer, persisted to `localStorage`
- Email-only checkout — no account required
- Instant fulfilment: time-limited, per-product download links backed by signed URLs to a private storage bucket
- Order confirmation email with download links (via Resend)
- Admin dashboard on the `admin.` subdomain
- Dark mode by default, light mode toggle

## Stack

| Concern    | Choice                              |
| ---------- | ----------------------------------- |
| Framework  | Next.js 15 (App Router, RSC)        |
| Styling    | Tailwind CSS + custom shadcn-style UI |
| Data / auth| Supabase (Postgres + Storage)       |
| Email      | Resend                              |
| State      | Zustand (cart)                      |
| Animation  | Framer Motion                       |

## Getting started

### 1. Install

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the tables, RLS policies, and the `previews` (public) and `files` (private) storage buckets.

### 3. Configure environment

Copy the example and fill it in:

```bash
cp .env.example .env.local
```

| Variable                        | Notes                                                              |
| ------------------------------- | ------------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | Project URL from Supabase → Settings → API                         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon public key — safe in the browser                              |
| `SUPABASE_SERVICE_ROLE_KEY`     | **Server only.** Never expose to the client                        |
| `RESEND_API_KEY`                | Optional locally — if unset, emails log to the console instead     |
| `RESEND_FROM`                   | Verified sender address                                            |
| `NEXT_PUBLIC_SITE_URL`          | Base URL used in emails and download links                         |
| `NEXT_PUBLIC_ROOT_DOMAIN`       | Root domain for admin-subdomain detection                          |
| `NEXT_PUBLIC_ENABLE_DEV_PAY`    | `true` fakes a successful payment (see below). Keep `false` in prod |
| `DOWNLOAD_TOKEN_TTL_HOURS`      | How long download links stay valid (default 72)                    |

### 4. Seed sample products

```bash
npm run seed
```

This upserts six sample products so the storefront has content. Preview media points at public sample URLs; `file_path` values are placeholders until you upload real deliverables to the `files` bucket.

### 5. Run

```bash
npm run dev
```

- Storefront: http://localhost:3000
- Admin: http://admin.localhost:3000

## How checkout works

Checkout is email-only — no accounts. The flow:

1. Client posts the cart (product IDs + email) to `POST /api/checkout`.
2. The server **re-prices the cart from the database** — client-supplied prices are never trusted — and creates a `pending` order with snapshotted line items.
3. **Dev-pay mode** (`NEXT_PUBLIC_ENABLE_DEV_PAY=true`): the order is immediately marked `paid`, one download token per product is minted, and a confirmation email is sent. This exists so you can test the full flow before wiring a real payment provider.
4. The success page (`/success?order=…`) and the email both link to `GET /api/download/[token]`, which validates the token (paid order, not expired), then 302-redirects to a short-lived signed URL for the private file.

### Wiring real payments

When `NEXT_PUBLIC_ENABLE_DEV_PAY` is not `true`, `/api/checkout` returns the `pending` order ID instead of fulfilling. To go live:

1. On that response, hand off to your provider (Razorpay/Cashfree/Stripe) from the client.
2. Add a webhook route that verifies the provider signature, flips the order to `paid`, then calls `createDownloadTokens` and `sendOrderEmail` (the same helpers dev-pay uses in `src/app/api/checkout/route.ts`).

## Security notes

- **The admin dashboard has no authentication.** `src/middleware.ts` only routes the `admin.` subdomain to `/admin` and blocks `/admin` from the root domain — it does not verify identity. Before deploying, put real auth in front of it (Supabase Auth, Basic Auth, an access proxy, or IP allowlist). Do not expose the admin subdomain publicly until then.
- The **service-role key** bypasses RLS. It is used only in server code (`src/lib/supabase/server.ts`, API routes, the seed script) and must never reach the client.
- Deliverables live in the **private** `files` bucket and are only ever served through short-lived signed URLs minted after a token check — the files are never publicly listable.
- Keep `NEXT_PUBLIC_ENABLE_DEV_PAY=false` in production, or anyone can obtain paid downloads for free.

## Project layout

```
src/
  app/
    api/checkout/           create + fulfil orders
    api/download/[token]/   token → signed URL redirect
    api/orders/[id]/        order details for success page
    admin/                  dashboard (subdomain-gated)
    p/[slug]/               product detail
    checkout/  success/     purchase flow
    page.tsx                storefront home
  components/               UI primitives + storefront components
  lib/                      cart store, products, download + email helpers, supabase clients
supabase/schema.sql         database + storage setup
scripts/seed.ts             sample product seeder
```

## Scripts

| Command         | Does                          |
| --------------- | ----------------------------- |
| `npm run dev`   | Start the dev server          |
| `npm run build` | Production build              |
| `npm run start` | Serve the production build    |
| `npm run seed`  | Upsert sample products        |
| `npm run lint`  | Lint                          |
