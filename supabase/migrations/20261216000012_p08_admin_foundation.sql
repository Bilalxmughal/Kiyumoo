-- P08: admin roles/permissions, CMS, audit log, product moderation.

create table public.admin_roles (
  id          uuid primary key default uuid_generate_v4(),
  name        text unique not null check (length(name) between 2 and 60),
  description text,
  permissions text[] not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.admin_members (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  role_id    uuid not null references public.admin_roles(id) on delete restrict,
  created_at timestamptz not null default now()
);
create index on public.admin_members(role_id);

create or replace function public.has_permission(perm text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_superadmin() or exists (
    select 1 from public.admin_members m
    join public.admin_roles r on r.id = m.role_id
    where m.user_id = auth.uid() and perm = any(r.permissions)
  );
$$;

create or replace function public.my_admin_access()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'superadmin', public.is_superadmin(),
    'role', (select r.name from public.admin_members m join public.admin_roles r on r.id = m.role_id where m.user_id = auth.uid()),
    'permissions', coalesce((select to_jsonb(r.permissions) from public.admin_members m join public.admin_roles r on r.id = m.role_id where m.user_id = auth.uid()), '[]'::jsonb)
  );
$$;

alter table public.admin_roles enable row level security;
alter table public.admin_members enable row level security;
grant select, insert, update, delete on public.admin_roles, public.admin_members to authenticated;
create policy "admin_roles: superadmin rw" on public.admin_roles for all using (public.is_superadmin());
create policy "admin_members: superadmin rw" on public.admin_members for all using (public.is_superadmin());

insert into public.admin_roles (name, description, permissions) values
  ('Operations',      'Day-to-day marketplace operations', array['dashboard:view','applications:view','applications:approve','brands:view','brands:update','catalogue:view','catalogue:update','users:view']),
  ('Brand manager',   'Applications and brand accounts',   array['dashboard:view','applications:view','applications:approve','brands:view','brands:update']),
  ('Finance',         'Read access for finance',           array['dashboard:view','brands:view']),
  ('Marketing',       'Banners and announcements',         array['dashboard:view','cms:view','cms:create','cms:update','cms:delete','categories:view']),
  ('Support manager', 'Support leadership',                array['dashboard:view','users:view','brands:view','audit:view']),
  ('Support agent',   'Customer support',                  array['users:view','brands:view']),
  ('Catalogue',       'Products and categories',           array['dashboard:view','catalogue:view','catalogue:update','categories:view','categories:create','categories:update','categories:delete']),
  ('Logistics',       'Delivery operations',               array['dashboard:view','brands:view']),
  ('Analyst',         'Read-only reporting',               array['dashboard:view','brands:view','catalogue:view','categories:view']);

-- Product moderation, kept separate from status so Shopify sync cannot undo it.
alter table public.products add column admin_hidden boolean not null default false;

create or replace function public.guard_product_moderation()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null and not public.has_permission('catalogue:update') and (
       (tg_op = 'INSERT' and new.admin_hidden)
    or (tg_op = 'UPDATE' and new.admin_hidden is distinct from old.admin_hidden)
  ) then
    raise exception 'not allowed to change product moderation' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger trg_products_guard_moderation
  before insert or update on public.products
  for each row execute function public.guard_product_moderation();

drop policy "products: public read" on public.products;
create policy "products: public read" on public.products for select using (
  (status = 'active' and not admin_hidden
    and exists (select 1 from public.brands b where b.id = brand_id and b.status = 'approved'))
  or public.is_brand_admin(brand_id)
  or public.has_permission('catalogue:view')
);

drop policy "variants: public read" on public.product_variants;
create policy "variants: public read" on public.product_variants for select using (
  exists (select 1 from public.products p where p.id = product_variants.product_id)
);

create policy "products: staff update" on public.products
  for update using (public.has_permission('catalogue:update'));

-- Brands
create policy "brands: staff read" on public.brands
  for select using (public.has_permission('brands:view') or public.has_permission('catalogue:view'));
create policy "brands: staff update" on public.brands
  for update using (public.has_permission('brands:update'));
create policy "brands: approver insert" on public.brands
  for insert with check (public.has_permission('applications:approve'));
create policy "brands: approver read" on public.brands
  for select using (public.has_permission('applications:approve'));

create or replace function public.guard_brand_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null and not public.has_permission('brands:update') and (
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

-- Applications and users
create policy "merchant_apps: staff read" on public.merchant_applications
  for select using (public.has_permission('applications:view'));
create policy "merchant_apps: staff review" on public.merchant_applications
  for update using (public.has_permission('applications:approve'));
create policy "profiles: staff read" on public.profiles
  for select using (public.has_permission('users:view') or public.has_permission('applications:view'));

-- Categories
grant insert, update, delete on public.categories to authenticated;
create policy "categories: staff insert" on public.categories
  for insert with check (public.has_permission('categories:create'));
create policy "categories: staff update" on public.categories
  for update using (public.has_permission('categories:update'));
create policy "categories: staff delete" on public.categories
  for delete using (public.has_permission('categories:delete'));

-- CMS
create table public.cms_items (
  id         uuid primary key default uuid_generate_v4(),
  kind       text not null check (kind in ('banner','announcement')),
  title      text not null check (length(title) between 1 and 160),
  body       text,
  image_url  text check (image_url ~* '^https://'),
  deep_link  text check (deep_link ~* '^(https://|kiyumoo://|/)'),
  status     text not null default 'draft' check (status in ('draft','published')),
  sort_order int not null default 0,
  starts_at  timestamptz,
  ends_at    timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create index on public.cms_items(status, kind, sort_order);
create trigger trg_cms_items_updated_at before update on public.cms_items
  for each row execute function public.set_updated_at();
create trigger trg_admin_roles_updated_at before update on public.admin_roles
  for each row execute function public.set_updated_at();

alter table public.cms_items enable row level security;
grant select on public.cms_items to anon;
grant select, insert, update, delete on public.cms_items to authenticated;
create policy "cms: public read" on public.cms_items for select using (
  status = 'published'
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at > now())
);
create policy "cms: staff read" on public.cms_items for select to authenticated using (public.has_permission('cms:view'));
create policy "cms: staff insert" on public.cms_items for insert with check (public.has_permission('cms:create'));
create policy "cms: staff update" on public.cms_items for update using (public.has_permission('cms:update'));
create policy "cms: staff delete" on public.cms_items for delete using (public.has_permission('cms:delete'));

-- Audit log: written only by triggers.
create table public.admin_audit_log (
  id         bigint generated always as identity primary key,
  actor_id   uuid,
  action     text not null,
  table_name text not null,
  record_id  text,
  changes    jsonb not null,
  created_at timestamptz not null default now()
);
create index on public.admin_audit_log(created_at desc);
alter table public.admin_audit_log enable row level security;
revoke all on public.admin_audit_log from anon, authenticated;
grant select on public.admin_audit_log to authenticated;
create policy "audit: staff read" on public.admin_audit_log
  for select using (public.has_permission('audit:view'));

create or replace function public.write_admin_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  o jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  n jsonb := case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
  diff jsonb;
begin
  if auth.uid() is null or not coalesce(
       (public.my_admin_access()->>'superadmin')::boolean or public.my_admin_access()->>'role' is not null,
       false) then
    return coalesce(new, old);
  end if;
  if tg_op = 'UPDATE' then
    select jsonb_object_agg(key, jsonb_build_object('from', o->key, 'to', value)) into diff
    from jsonb_each(n) where value is distinct from o->key and key <> 'updated_at';
    if diff is null then return new; end if;
  else
    diff := case when tg_op = 'INSERT' then n else o end;
  end if;
  insert into public.admin_audit_log (actor_id, action, table_name, record_id, changes)
  values (auth.uid(), lower(tg_op), tg_table_name, coalesce(n->>'id', o->>'id', n->>'user_id', o->>'user_id'), diff);
  return coalesce(new, old);
end;
$$;

create trigger trg_audit_brands      after insert or update or delete on public.brands                for each row execute function public.write_admin_audit();
create trigger trg_audit_products    after update or delete           on public.products              for each row execute function public.write_admin_audit();
create trigger trg_audit_categories  after insert or update or delete on public.categories            for each row execute function public.write_admin_audit();
create trigger trg_audit_cms         after insert or update or delete on public.cms_items             for each row execute function public.write_admin_audit();
create trigger trg_audit_roles       after insert or update or delete on public.admin_roles           for each row execute function public.write_admin_audit();
create trigger trg_audit_members     after insert or update or delete on public.admin_members         for each row execute function public.write_admin_audit();
create trigger trg_audit_apps        after update                     on public.merchant_applications for each row execute function public.write_admin_audit();

-- Dashboard aggregates without granting row access to orders.
create or replace function public.admin_dashboard_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_permission('dashboard:view') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'brands',       (select jsonb_build_object('total', count(*), 'approved', count(*) filter (where status = 'approved'), 'suspended', count(*) filter (where status = 'suspended')) from brands),
    'products',     (select jsonb_build_object('total', count(*), 'active', count(*) filter (where status = 'active' and not admin_hidden), 'hidden', count(*) filter (where admin_hidden)) from products),
    'applications', (select jsonb_build_object('total', count(*), 'pending', count(*) filter (where status = 'pending')) from merchant_applications),
    'users',        (select count(*) from profiles),
    'orders',       (select jsonb_build_object('total', count(*), 'gmv_pkr', coalesce(sum(total_pkr) filter (where status not in ('cancelled','refunded')), 0)) from orders),
    'signups',      (select jsonb_agg(jsonb_build_object('date', d::date, 'count', (select count(*) from profiles p where p.created_at >= d and p.created_at < d + interval '1 day')) order by d)
                       from generate_series(date_trunc('day', now()) - interval '13 days', date_trunc('day', now()), interval '1 day') d)
  );
end;
$$;

revoke execute on function public.admin_dashboard_stats() from public, anon;
grant execute on function public.admin_dashboard_stats() to authenticated;
grant execute on function public.has_permission(text), public.my_admin_access() to anon, authenticated;
