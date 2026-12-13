-- =============================================================
-- Kiyumoo — Table Grants for anon + authenticated roles
-- Phase 04 | 2026-12-13
-- RLS is enabled on all tables; grants are the outer permission
-- layer that must exist for Postgres to even evaluate RLS.
-- =============================================================

-- Schema usage
grant usage on schema public to anon, authenticated;

-- Public read tables (anon can SELECT; RLS restricts rows)
grant select on public.categories       to anon, authenticated;
grant select on public.brands           to anon, authenticated;
grant select on public.products         to anon, authenticated;
grant select on public.product_variants to anon, authenticated;

-- Authenticated-only tables (full DML; RLS restricts by uid)
grant select, insert, update, delete on public.profiles        to authenticated;
grant select, insert, update, delete on public.addresses       to authenticated;
grant select, insert, update, delete on public.orders          to authenticated;
grant select, insert, update, delete on public.order_items     to authenticated;
grant select, insert, update, delete on public.wishlists       to authenticated;
grant select, insert, update, delete on public.cart_items      to authenticated;
-- brand admins write products/variants via authenticated role
grant insert, update, delete on public.brands           to authenticated;
grant insert, update, delete on public.products         to authenticated;
grant insert, update, delete on public.product_variants to authenticated;
