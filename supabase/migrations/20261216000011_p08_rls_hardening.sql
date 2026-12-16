-- P08: close privilege-escalation paths found in the live RLS policies.

-- P07 "backend" policies were granted to public and let any authenticated user write any row.
drop policy if exists "brands: backend insert"   on public.brands;
drop policy if exists "products: backend write"  on public.products;
drop policy if exists "products: backend update" on public.products;
drop policy if exists "products: backend delete" on public.products;
drop policy if exists "variants: backend write"  on public.product_variants;
drop policy if exists "variants: backend update" on public.product_variants;
drop policy if exists "variants: backend delete" on public.product_variants;
drop policy if exists "shopify_sessions: backend insert" on public.shopify_sessions;
drop policy if exists "shopify_sessions: backend update" on public.shopify_sessions;

revoke truncate on all tables in schema public from anon, authenticated;

-- Only a superadmin may change profiles.role.
create or replace function public.guard_profile_role()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null and not public.is_superadmin() then
    raise exception 'not allowed to change role' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger trg_profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- Applicants may only create a clean pending application.
drop policy if exists "merchant_apps: own insert" on public.merchant_applications;
create policy "merchant_apps: own insert" on public.merchant_applications
  for insert with check (
    applicant_id = auth.uid()
    and status = 'pending'
    and brand_id is null
    and reviewer_id is null
    and reviewed_at is null
  );

-- Brand owners may edit their storefront, not their trust/commercial fields.
create or replace function public.guard_brand_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_superadmin() and (
       new.status is distinct from old.status
    or new.is_verified is distinct from old.is_verified
    or new.cashback_pct is distinct from old.cashback_pct
    or new.owner_id is distinct from old.owner_id
    or new.shopify_domain is distinct from old.shopify_domain
  ) then
    raise exception 'not allowed to change protected brand fields' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger trg_brands_guard_fields
  before update on public.brands
  for each row execute function public.guard_brand_fields();
