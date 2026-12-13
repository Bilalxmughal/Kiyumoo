-- Add default_price_pkr to products for efficient price sorting.
-- Maintained by trigger on product_variants insert/update/delete.

alter table public.products
  add column if not exists default_price_pkr bigint not null default 0;

-- Back-fill from existing default variants
update public.products p
set default_price_pkr = v.price_pkr
from public.product_variants v
where v.product_id = p.id
  and v.is_default = true;

-- Trigger function: keep products.default_price_pkr in sync
create or replace function public.sync_product_default_price()
returns trigger language plpgsql as $$
begin
  if (TG_OP = 'DELETE') then
    update public.products
    set default_price_pkr = coalesce(
      (select price_pkr from public.product_variants
       where product_id = OLD.product_id and is_default = true limit 1), 0)
    where id = OLD.product_id;
    return OLD;
  else
    if NEW.is_default then
      update public.products
      set default_price_pkr = NEW.price_pkr
      where id = NEW.product_id;
    end if;
    return NEW;
  end if;
end;
$$;

drop trigger if exists trg_sync_product_default_price on public.product_variants;
create trigger trg_sync_product_default_price
after insert or update or delete on public.product_variants
for each row execute function public.sync_product_default_price();

-- Index for price sort
create index if not exists idx_products_default_price on public.products(default_price_pkr);
