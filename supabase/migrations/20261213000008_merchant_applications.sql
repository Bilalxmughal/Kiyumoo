-- =============================================================
-- Kiyumoo — Merchant Applications
-- Phase 06 | 2026-12-13
-- =============================================================

-- Enum
create type application_status as enum ('pending', 'approved', 'rejected', 'withdrawn');

-- Merchant applications table
create table public.merchant_applications (
  id               uuid primary key default uuid_generate_v4(),

  -- Applicant
  applicant_id     uuid not null references public.profiles(id) on delete cascade,

  -- Brand info
  brand_name       text not null,
  description      text,
  logo_url         text,
  website_url      text,
  instagram_url    text,
  shopify_domain   text,
  city             text,
  province         pk_province,

  -- Application state
  status           application_status not null default 'pending',
  reviewer_id      uuid references public.profiles(id) on delete set null,
  reviewer_note    text,
  reviewed_at      timestamptz,

  -- Linked brand (set when approved)
  brand_id         uuid references public.brands(id) on delete set null,

  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index on public.merchant_applications(applicant_id);
create index on public.merchant_applications(status);
create index on public.merchant_applications(brand_id);

comment on table public.merchant_applications is 'Merchant onboarding applications — pending admin review';

-- RLS
alter table public.merchant_applications enable row level security;

-- Applicant: apni application dekh sakta hai
create policy "merchant_apps: own read"
  on public.merchant_applications for select
  using (applicant_id = auth.uid() or public.is_superadmin());

-- Applicant: apply kar sakta hai
create policy "merchant_apps: own insert"
  on public.merchant_applications for insert
  with check (applicant_id = auth.uid());

-- Applicant: draft withdraw kar sakta hai (pending mein hi)
create policy "merchant_apps: own withdraw"
  on public.merchant_applications for update
  using (applicant_id = auth.uid() and status = 'pending')
  with check (status = 'withdrawn');

-- Superadmin: sab kuch
create policy "merchant_apps: superadmin rw"
  on public.merchant_applications for all
  using (public.is_superadmin());

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger merchant_applications_updated_at
  before update on public.merchant_applications
  for each row execute function public.set_updated_at();

-- Grants
grant select, insert, update on public.merchant_applications to authenticated;
grant select on public.merchant_applications to anon;
