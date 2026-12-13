-- =============================================================
-- Kiyumoo — Row Level Security Policies
-- Phase 03 | 2026-12-13
-- =============================================================

alter table public.profiles          enable row level security;
alter table public.categories        enable row level security;
alter table public.brands            enable row level security;
alter table public.products          enable row level security;
alter table public.product_variants  enable row level security;
alter table public.addresses         enable row level security;
alter table public.orders            enable row level security;
alter table public.order_items       enable row level security;
alter table public.wishlists         enable row level security;
alter table public.cart_items        enable row level security;

-- Helpers
create or replace function public.is_superadmin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'superadmin');
$$;

create or replace function public.is_brand_admin(brand_uuid uuid)
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.brands where id = brand_uuid and owner_id = auth.uid());
$$;

-- profiles
create policy "profiles: own read"   on public.profiles for select using (id = auth.uid() or public.is_superadmin());
create policy "profiles: own update" on public.profiles for update using (id = auth.uid());

-- categories — public read
create policy "categories: public read"   on public.categories for select using (true);
create policy "categories: superadmin rw" on public.categories for all    using (public.is_superadmin());

-- brands
create policy "brands: public read"   on public.brands for select using (status = 'approved' or owner_id = auth.uid() or public.is_superadmin());
create policy "brands: owner update"  on public.brands for update using (owner_id = auth.uid());
create policy "brands: superadmin rw" on public.brands for all    using (public.is_superadmin());

-- products
create policy "products: public read"   on public.products for select using (status = 'active' or public.is_brand_admin(brand_id) or public.is_superadmin());
create policy "products: brand admin rw" on public.products for all   using (public.is_brand_admin(brand_id) or public.is_superadmin());

-- product_variants
create policy "variants: public read"    on public.product_variants for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.status = 'active' or public.is_brand_admin(p.brand_id) or public.is_superadmin()))
);
create policy "variants: brand admin rw" on public.product_variants for all using (
  exists (select 1 from public.products p where p.id = product_id and (public.is_brand_admin(p.brand_id) or public.is_superadmin()))
);

-- addresses
create policy "addresses: own crud" on public.addresses for all using (user_id = auth.uid());

-- orders
create policy "orders: own read"      on public.orders for select    using (user_id = auth.uid() or public.is_superadmin());
create policy "orders: own insert"    on public.orders for insert with check (user_id = auth.uid());
create policy "orders: superadmin rw" on public.orders for all       using (public.is_superadmin());

-- order_items
create policy "order_items: via order" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_superadmin()))
);
create policy "order_items: brand read" on public.order_items for select using (public.is_brand_admin(brand_id));

-- wishlists
create policy "wishlists: own crud" on public.wishlists for all using (user_id = auth.uid());

-- cart_items
create policy "cart_items: own crud" on public.cart_items for all using (user_id = auth.uid());
