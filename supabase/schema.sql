-- Spline Motion — database schema
-- Run this in the Supabase SQL editor (Dashboard → SQL → New query).
-- Safe to re-run: uses IF NOT EXISTS / idempotent policy drops.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  slug              text unique not null,
  title             text not null,
  description       text not null default '',
  price             integer not null default 0,          -- paise
  file_size         text,                                 -- e.g. "1.2 GB"
  format            text,                                 -- e.g. "After Effects 2024+"
  category          text,                                 -- e.g. "ae_project" | "sfx_pack"
  video_preview_url text,
  thumbnail_url     text,
  video_code        text,                                 -- optional short code to search a product by
  file_path         text not null default '',             -- path inside private `files` bucket
  is_free           boolean not null default false,       -- free products skip payment
  is_published      boolean not null default false,
  created_at        timestamptz not null default now()
);

-- Backfill for existing databases created before is_free existed.
alter table public.products
  add column if not exists is_free boolean not null default false;

-- Backfill for databases created before video_code existed.
alter table public.products
  add column if not exists video_code text;

create index if not exists products_category_idx on public.products (category);
create index if not exists products_published_idx on public.products (is_published);
create index if not exists products_video_code_idx on public.products (video_code);

-- ---------------------------------------------------------------------------
-- site_settings  (single-row store for editable profile/social config)
--   Read on the storefront via the service client; written from the admin
--   Profile editor. `socials` holds { platform: { href, enabled } }.
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id          text primary key default 'site',
  socials     jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- Seed the singleton row (id = 'site'); safe to re-run.
insert into public.site_settings (id, socials)
values ('site', '{}'::jsonb)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  email         text not null,
  status        text not null default 'pending',          -- pending | paid | failed
  amount        integer not null default 0,               -- paise
  provider      text not null default 'dev',              -- dev | razorpay | cashfree
  provider_ref  text,
  created_at    timestamptz not null default now()
);

create index if not exists orders_email_idx on public.orders (email);

-- ---------------------------------------------------------------------------
-- order_items  (price + title snapshotted at purchase time)
-- ---------------------------------------------------------------------------
create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders (id) on delete cascade,
  product_id  uuid not null references public.products (id),
  price       integer not null default 0,                 -- paise snapshot
  title       text not null default ''                    -- title snapshot
);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- download_tokens  (time-limited, per product per order)
-- ---------------------------------------------------------------------------
create table if not exists public.download_tokens (
  token           text primary key,
  order_id        uuid not null references public.orders (id) on delete cascade,
  product_id      uuid not null references public.products (id),
  expires_at      timestamptz not null,
  download_count  integer not null default 0,
  created_at      timestamptz not null default now()
);

create index if not exists download_tokens_order_idx on public.download_tokens (order_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
--   The storefront (anon key) may ONLY read published products.
--   Orders / items / tokens are written and read exclusively via the
--   service-role key on the server, which bypasses RLS.
-- ---------------------------------------------------------------------------
alter table public.products        enable row level security;
alter table public.orders          enable row level security;
alter table public.order_items     enable row level security;
alter table public.download_tokens enable row level security;
alter table public.site_settings   enable row level security;

-- site_settings is read + written server-side via the service-role key, which
-- bypasses RLS. No anon policy → anon access denied by default.

drop policy if exists "public reads published products" on public.products;
create policy "public reads published products"
  on public.products for select
  using (is_published = true);

-- No anon policies on orders / order_items / download_tokens:
-- with RLS enabled and no policy, anon access is denied by default.

-- ---------------------------------------------------------------------------
-- Storage buckets
--   previews : public  (video previews + thumbnails)
--   files    : private (the actual deliverables; served via signed URLs only)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('previews', 'previews', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('files', 'files', false)
on conflict (id) do nothing;

-- Allow anyone to read from the public previews bucket.
drop policy if exists "public read previews" on storage.objects;
create policy "public read previews"
  on storage.objects for select
  using (bucket_id = 'previews');
