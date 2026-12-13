-- =============================================================
-- Kiyumoo — Core Schema Migration
-- Phase 03 | 2026-12-13
-- All monetary values in PKR paisa (integer minor units)
-- =============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- Enums
create type user_role       as enum ('customer', 'brand_admin', 'staff', 'superadmin');
create type brand_status    as enum ('pending', 'approved', 'suspended');
create type product_status  as enum ('draft', 'active', 'archived');
create type order_status    as enum ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');
create type payment_status  as enum ('pending', 'paid', 'failed', 'refunded');
create type address_type    as enum ('home', 'office', 'other');
create type pk_province     as enum ('Punjab', 'Sindh', 'KPK', 'Balochistan', 'AJK', 'Gilgit-Baltistan', 'ICT');

-- Profiles
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  phone         text unique,
  full_name     text,
  avatar_url    text,
  role          user_role not null default 'customer',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
comment on table public.profiles is 'Public user profile — 1-to-1 with auth.users';

-- Categories
create table public.categories (
  id            uuid primary key default uuid_generate_v4(),
  slug          text unique not null,
  name          text not null,
  name_ur       text,
  parent_id     uuid references public.categories(id) on delete set null,
  image_url     text,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now()
);
create index on public.categories(parent_id);
create index on public.categories(slug);

-- Brands
create table public.brands (
  id              uuid primary key default uuid_generate_v4(),
  slug            text unique not null,
  name            text not null,
  description     text,
  logo_url        text,
  cover_url       text,
  city            text,
  province        pk_province,
  website_url     text,
  instagram_url   text,
  status          brand_status not null default 'pending',
  is_verified     boolean not null default false,
  owner_id        uuid references public.profiles(id) on delete set null,
  cashback_pct    numeric(4,2) not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on public.brands(slug);
create index on public.brands(status);
create index on public.brands using gin(name gin_trgm_ops);

-- Products
create table public.products (
  id              uuid primary key default uuid_generate_v4(),
  brand_id        uuid not null references public.brands(id) on delete cascade,
  category_id     uuid references public.categories(id) on delete set null,
  name            text not null,
  description     text,
  images          text[] not null default '{}',
  status          product_status not null default 'draft',
  tags            text[] not null default '{}',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on public.products(brand_id);
create index on public.products(category_id);
create index on public.products(status);
create index on public.products using gin(name gin_trgm_ops);
create index on public.products using gin(tags);

-- Product Variants
create table public.product_variants (
  id                  uuid primary key default uuid_generate_v4(),
  product_id          uuid not null references public.products(id) on delete cascade,
  sku                 text,
  size                text,
  color               text,
  color_hex           text,
  price_pkr           bigint not null check (price_pkr >= 0),
  compare_price_pkr   bigint check (compare_price_pkr >= 0),
  stock               int not null default 0 check (stock >= 0),
  is_default          boolean not null default false,
  created_at          timestamptz not null default now()
);
create index on public.product_variants(product_id);
create unique index on public.product_variants(product_id, sku) where sku is not null;

-- Addresses
create table public.addresses (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  label       address_type not null default 'home',
  full_name   text not null,
  phone       text not null,
  line1       text not null,
  line2       text,
  city        text not null,
  province    pk_province not null,
  postal_code text,
  is_default  boolean not null default false,
  created_at  timestamptz not null default now()
);
create index on public.addresses(user_id);

-- Orders
create table public.orders (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid not null references public.profiles(id) on delete restrict,
  status            order_status not null default 'pending',
  payment_status    payment_status not null default 'pending',
  subtotal_pkr      bigint not null check (subtotal_pkr >= 0),
  shipping_pkr      bigint not null default 0 check (shipping_pkr >= 0),
  discount_pkr      bigint not null default 0 check (discount_pkr >= 0),
  total_pkr         bigint not null check (total_pkr >= 0),
  shipping_address  jsonb not null,
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index on public.orders(user_id);
create index on public.orders(status);
create index on public.orders(created_at desc);

-- Order Items
create table public.order_items (
  id                uuid primary key default uuid_generate_v4(),
  order_id          uuid not null references public.orders(id) on delete cascade,
  variant_id        uuid not null references public.product_variants(id) on delete restrict,
  brand_id          uuid not null references public.brands(id) on delete restrict,
  quantity          int not null check (quantity > 0),
  unit_price_pkr    bigint not null check (unit_price_pkr >= 0),
  product_snapshot  jsonb not null
);
create index on public.order_items(order_id);
create index on public.order_items(brand_id);

-- Wishlists
create table public.wishlists (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);
create index on public.wishlists(user_id);

-- Cart Items
create table public.cart_items (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  variant_id  uuid not null references public.product_variants(id) on delete cascade,
  quantity    int not null default 1 check (quantity > 0),
  created_at  timestamptz not null default now(),
  unique (user_id, variant_id)
);
create index on public.cart_items(user_id);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at  before update on public.profiles  for each row execute function public.set_updated_at();
create trigger trg_brands_updated_at    before update on public.brands    for each row execute function public.set_updated_at();
create trigger trg_products_updated_at  before update on public.products  for each row execute function public.set_updated_at();
create trigger trg_orders_updated_at    before update on public.orders    for each row execute function public.set_updated_at();

-- Auto-create profile on sign-up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, phone, full_name)
  values (
    new.id,
    new.phone,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
