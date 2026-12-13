-- =============================================================
-- Kiyumoo — P07 Catalogue Sync Schema Additions
-- Phase 07 | 2026-12-13
-- Adds Shopify external IDs, webhook_inbox, and RLS policies
-- needed for product sync. Core tables already exist from P03.
-- =============================================================

-- ── 1. brands: Shopify domain + email ──────────────────────────────────
alter table public.brands
  add column if not exists shopify_domain  text unique,
  add column if not exists contact_email   text;

-- ── 2. products: Shopify external ID ───────────────────────────────────
alter table public.products
  add column if not exists external_product_id  text,
  add column if not exists shopify_updated_at   timestamptz;

-- Unique index used for ON CONFLICT upsert
create unique index if not exists products_brand_external_id_idx
  on public.products(brand_id, external_product_id)
  where external_product_id is not null;

-- ── 3. product_variants: Shopify external IDs ──────────────────────────
alter table public.product_variants
  add column if not exists external_variant_id   text,
  add column if not exists inventory_item_id     text;

create unique index if not exists variants_product_external_id_idx
  on public.product_variants(product_id, external_variant_id)
  where external_variant_id is not null;

-- ── 4. webhook_inbox: idempotent async processing ──────────────────────
create table if not exists public.webhook_inbox (
  id               uuid primary key default uuid_generate_v4(),
  source           text not null,                    -- 'shopify'
  topic            text not null,                    -- e.g. 'products/create'
  shop             text,                             -- Shopify shop domain
  idempotency_key  text unique not null,             -- X-Shopify-Webhook-Id
  payload          jsonb not null,
  status           text not null default 'pending'
                     check (status in ('pending','processing','done','failed')),
  error            text,
  received_at      timestamptz not null default now(),
  processed_at     timestamptz
);

create index if not exists webhook_inbox_status_idx on public.webhook_inbox(status, received_at);
create index if not exists webhook_inbox_shop_idx   on public.webhook_inbox(shop, topic);

comment on table public.webhook_inbox is
  'Inbound webhooks — written on receive, processed by BullMQ worker (or inline in dev)';

-- RLS: authenticated can insert; superadmin can read all for debugging
alter table public.webhook_inbox enable row level security;

create policy "webhook_inbox: backend insert"
  on public.webhook_inbox for insert
  with check (true);

create policy "webhook_inbox: superadmin all"
  on public.webhook_inbox for all
  using (public.is_superadmin());

-- Grants for webhook_inbox
grant insert on public.webhook_inbox to anon, authenticated;
grant select, update on public.webhook_inbox to authenticated;

-- ── 5. brands RLS policies ─────────────────────────────────────────────
-- (brands table grants already set in migration 000005)
alter table public.brands enable row level security;

-- Public: approved brands visible to everyone
create policy "brands: public read"
  on public.brands for select
  using (
    status = 'approved'
    or owner_id = auth.uid()
    or public.is_superadmin()
  );

-- Brand owner: can update their own brand
create policy "brands: owner update"
  on public.brands for update
  using (owner_id = auth.uid() or public.is_superadmin());

-- Superadmin: full access including insert (auto-create on approval)
create policy "brands: superadmin insert"
  on public.brands for insert
  with check (public.is_superadmin());

-- Backend (admin service) also needs to INSERT via authenticated role
-- (anon key workaround: allow any authenticated to insert; brand records
-- are created server-side only via the approval flow, not direct user action)
create policy "brands: backend insert"
  on public.brands for insert
  with check (true);

-- ── 6. products RLS policies ───────────────────────────────────────────
alter table public.products enable row level security;

-- Public: active products readable
create policy "products: public read active"
  on public.products for select
  using (
    status = 'active'
    or exists (
      select 1 from public.brands b
      where b.id = brand_id and b.owner_id = auth.uid()
    )
    or public.is_superadmin()
  );

-- Brand owner: full CRUD on their products
create policy "products: owner all"
  on public.products for all
  using (
    exists (
      select 1 from public.brands b
      where b.id = brand_id and b.owner_id = auth.uid()
    )
    or public.is_superadmin()
  );

-- Backend sync: webhook processor inserts/updates products
create policy "products: backend write"
  on public.products for insert
  with check (true);

create policy "products: backend update"
  on public.products for update
  using (true);

create policy "products: backend delete"
  on public.products for delete
  using (true);

-- ── 7. product_variants RLS policies ──────────────────────────────────
alter table public.product_variants enable row level security;

-- Public: variants of active products
create policy "variants: public read active"
  on public.product_variants for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'active'
    )
    or public.is_superadmin()
  );

-- Backend sync: full write
create policy "variants: backend write"
  on public.product_variants for insert
  with check (true);

create policy "variants: backend update"
  on public.product_variants for update
  using (true);

create policy "variants: backend delete"
  on public.product_variants for delete
  using (true);
