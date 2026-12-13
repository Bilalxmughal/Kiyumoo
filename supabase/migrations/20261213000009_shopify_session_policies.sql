-- =============================================================
-- Kiyumoo — Shopify Session RLS Policies
-- Phase 06 | 2026-12-13
-- shopify_sessions had RLS enabled but no policies (service-role
-- bypass assumed). Until Phase 22 (Vault / real service-role key),
-- add minimal policies so merchant status check works.
-- =============================================================

-- Superadmin: full access
create policy "shopify_sessions: superadmin all"
  on public.shopify_sessions for all
  using (public.is_superadmin());

-- Approved merchant: can read session for their own store
create policy "shopify_sessions: approved merchant read"
  on public.shopify_sessions for select
  using (
    exists (
      select 1 from public.merchant_applications ma
      where ma.applicant_id = auth.uid()
        and ma.shopify_domain = shop
        and ma.status = 'approved'
    )
  );

-- OAuth callback upsert: any authenticated request may insert/update.
-- Security gate is Shopify HMAC verification in the application layer,
-- not row-level auth. Phase 22 migrates to Vault + real service-role key.
create policy "shopify_sessions: backend insert"
  on public.shopify_sessions for insert
  with check (true);

create policy "shopify_sessions: backend update"
  on public.shopify_sessions for update
  using (true);
