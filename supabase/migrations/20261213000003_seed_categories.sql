-- Seed: root categories + sub-categories (English only)
insert into public.categories (id, slug, name, parent_id, sort_order) values
  ('cat-women',       'women',       'Women',       null, 1),
  ('cat-men',         'men',         'Men',         null, 2),
  ('cat-kids',        'kids',        'Kids',        null, 3),
  ('cat-beauty',      'beauty',      'Beauty',      null, 4),
  ('cat-accessories', 'accessories', 'Accessories', null, 5),
  ('cat-home',        'home',        'Home & Living', null, 6),

  -- Women sub-categories
  ('cat-women-unstitched', 'women-unstitched', 'Unstitched',    'cat-women', 1),
  ('cat-women-stitched',   'women-stitched',   'Ready to Wear', 'cat-women', 2),
  ('cat-women-shoes',      'women-shoes',      'Shoes',         'cat-women', 3),

  -- Men sub-categories
  ('cat-men-shalwar',  'men-shalwar',   'Shalwar Kameez', 'cat-men', 1),
  ('cat-men-western',  'men-western',   'Western Wear',   'cat-men', 2),
  ('cat-men-shoes',    'men-shoes',     'Shoes',          'cat-men', 3),

  -- Beauty sub-category
  ('cat-beauty-skincare', 'beauty-skincare', 'Skincare', 'cat-beauty', 1)

on conflict (id) do update set
  slug       = excluded.slug,
  name       = excluded.name,
  sort_order = excluded.sort_order;
