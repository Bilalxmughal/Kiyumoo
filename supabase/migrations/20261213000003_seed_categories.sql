-- =============================================================
-- Kiyumoo — Seed: Base Categories
-- Phase 03 | 2026-12-13
-- =============================================================

insert into public.categories (slug, name, name_ur, sort_order) values
  ('women',       'Women',          'خواتین',      1),
  ('men',         'Men',            'مردانہ',      2),
  ('kids',        'Kids',           'بچے',         3),
  ('home-living', 'Home & Living',  'گھر',         4),
  ('beauty',      'Beauty',         'بیوٹی',       5),
  ('accessories', 'Accessories',    'لوازمات',     6);

-- Sub-categories: Women
insert into public.categories (slug, name, name_ur, parent_id, sort_order)
select 'women-' || sub.slug, sub.name, sub.name_ur, c.id, sub.sort
from public.categories c,
(values
  ('unstitched',  'Unstitched',   'بنا سلا',    1),
  ('stitched',    'Stitched',     'سلا ہوا',    2),
  ('western',     'Western',      'ویسٹرن',      3),
  ('abayas',      'Abayas',       'عبایہ',       4),
  ('shoes',       'Shoes',        'جوتے',        5),
  ('bags',        'Bags',         'بیگ',         6)
) as sub(slug, name, name_ur, sort)
where c.slug = 'women';

-- Sub-categories: Men
insert into public.categories (slug, name, name_ur, parent_id, sort_order)
select 'men-' || sub.slug, sub.name, sub.name_ur, c.id, sub.sort
from public.categories c,
(values
  ('shalwar-kameez', 'Shalwar Kameez', 'شلوار قمیض', 1),
  ('shirts',         'Shirts',          'قمیضیں',      2),
  ('trousers',       'Trousers',        'پتلون',        3),
  ('shoes',          'Shoes',           'جوتے',         4),
  ('watches',        'Watches',         'گھڑیاں',       5)
) as sub(slug, name, name_ur, sort)
where c.slug = 'men';
