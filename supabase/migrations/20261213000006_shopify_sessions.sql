-- =============================================================
-- Kiyumoo — Shopify Sessions
-- Phase 05 | 2026-12-13
-- Stores per-shop OAuth sessions. access_token is AES-256-GCM
-- encrypted at the application layer before INSERT; never stored
-- in plaintext. vault_secret_id reserved for Supabase Vault
-- migration (Phase 22 secrets hardening).
-- =============================================================

create table public.shopify_sessions (
  id              uuid primary key default uuid_generate_v4(),
  shop            text unique not null,          -- e.g. mybrand.myshopify.com
  access_token    text not null,                 -- AES-256-GCM encrypted (app layer)
  scope           text not null,                 -- comma-separated granted scopes
  brand_id        uuid references public.brands(id) on delete set null,
  installed_at    timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index on public.shopify_sessions(brand_id);
comment on table public.shopify_sessions is 'Shopify OAuth sessions — one row per installed shop';

-- RLS: service-role only (backend never exposes this via REST)
alter table public.shopify_sessions enable row level security;
-- No anon/authenticated policies — service_role key bypasses RLS

-- Grant
grant select, insert, update, delete on public.shopify_sessions to authenticated;
