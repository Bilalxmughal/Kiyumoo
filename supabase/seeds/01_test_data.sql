-- =============================================================================
-- KIYUMOO — Test seed data
-- Run order: migrations first, then this file.
-- Safe to re-run: all inserts use ON CONFLICT DO NOTHING.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. BRANDS
-- ---------------------------------------------------------------------------
INSERT INTO public.brands (slug, name, description, city, province, status, is_verified, cashback_pct)
VALUES
  ('alkaram-studio',   'Al-Karam Studio',    'Premium Pakistani lawn and unstitched fabric brand.',    'Karachi',    'Sindh',  'approved', true,  5.00),
  ('gul-ahmed',        'Gul Ahmed',          'Iconic textile brand known for lawn collections.',       'Karachi',    'Sindh',  'approved', true,  4.50),
  ('khaadi',           'Khaadi',             'Fashion and lifestyle brand with handwoven fabrics.',    'Karachi',    'Sindh',  'approved', true,  6.00),
  ('sana-safinaz',     'Sana Safinaz',       'High-end fashion label for women.',                      'Karachi',    'Sindh',  'approved', true,  5.50),
  ('bonanza-satrangi', 'Bonanza Satrangi',   'Colourful clothing brand for the whole family.',         'Lahore',     'Punjab', 'approved', true,  4.00),
  ('cross-stitch',     'Cross Stitch',       'Contemporary Pakistani women''s wear brand.',            'Lahore',     'Punjab', 'approved', true,  4.00),
  ('orient-textiles',  'Orient Textiles',    'Quality lawn and winter fabric manufacturer.',           'Faisalabad', 'Punjab', 'approved', false, 3.50),
  ('sapphire',         'Sapphire',           'Trendy fashion brand for women and kids.',               'Lahore',     'Punjab', 'approved', true,  5.00),
  ('charcoal',         'Charcoal',           'Men''s fashion brand focusing on eastern wear.',         'Karachi',    'Sindh',  'approved', false, 3.00),
  ('j-junaid-jamshed', 'J. (Junaid Jamshed)','Classic menswear and women''s clothing brand.',         'Karachi',    'Sindh',  'approved', true,  4.50)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 2. PRODUCTS  (uses slugs → subquery to stay portable across environments)
-- ---------------------------------------------------------------------------
INSERT INTO public.products (brand_id, category_id, name, description, images, status, tags)
SELECT
  b.id, c.id, p.name, p.description,
  ARRAY[p.image_url], 'active'::product_status, string_to_array(p.tags, ',')
FROM (VALUES
  -- brand_slug, category_slug, name, description, image_url, tags
  ('alkaram-studio',   'women-unstitched',    'Summer Lawn 3-Piece',         'Al-Karam premium summer lawn 3-piece unstitched suit.',              'https://placehold.co/600x800?text=AlKaram+Lawn',       'lawn,summer,3-piece'),
  ('alkaram-studio',   'women-unstitched',    'Embroidered Chiffon Suit',    'Heavy embroidered chiffon 2-piece unstitched.',                       'https://placehold.co/600x800?text=AlKaram+Chiffon',    'chiffon,embroidered,festive'),
  ('gul-ahmed',        'women-unstitched',    'Ittehad Lawn 2-Piece',        'Signature Gul Ahmed lawn with floral print, 2-piece.',               'https://placehold.co/600x800?text=GulAhmed+Lawn',      'lawn,floral,2-piece'),
  ('khaadi',           'women-stitched',      'Khaddar Kurta',               'Ready-to-wear khaddar kurta with printed motifs.',                   'https://placehold.co/600x800?text=Khaadi+Kurta',       'khaddar,ready-to-wear,casual'),
  ('khaadi',           'women-stitched',      'Embroidered Lawn Shirt',      'Stitched lawn shirt with hand-crafted embroidery on neckline.',       'https://placehold.co/600x800?text=Khaadi+Embroidered', 'lawn,embroidered,casual'),
  ('sana-safinaz',     'women-stitched',      'Muzlin Stitched Suit',        'Sana Safinaz muzlin 3-piece stitched suit.',                          'https://placehold.co/600x800?text=SanaSafinaz+Muzlin', 'muzlin,formal,3-piece'),
  ('sana-safinaz',     'women-abayas',        'Nida Abaya',                  'Lightweight open abaya in nida fabric, solid colours.',              'https://placehold.co/600x800?text=SanaSafinaz+Abaya',  'abaya,nida,modest'),
  ('sapphire',         'women-stitched',      'Printed Lawn Shirt',          'Sapphire easy-care printed shirt, single-piece.',                    'https://placehold.co/600x800?text=Sapphire+Shirt',     'lawn,printed,casual'),
  ('j-junaid-jamshed', 'men-shalwar-kameez',  'J. Pret Shalwar Kameez',     'Classic Junaid Jamshed shalwar kameez in lawn fabric.',              'https://placehold.co/600x800?text=JJ+ShalwarKameez',   'shalwar-kameez,lawn,men'),
  ('j-junaid-jamshed', 'men-shalwar-kameez',  'J. Embroidered Kurta Suit',  'Festive embroidered kurta with shalwar and dupatta.',                 'https://placehold.co/600x800?text=JJ+Embroidered',     'embroidered,festive,men'),
  ('charcoal',         'men-shirts',          'Linen Casual Shirt',          'Breathable linen casual shirt in earthy tones.',                     'https://placehold.co/600x800?text=Charcoal+Linen',     'linen,casual,men'),
  ('charcoal',         'men-shirts',          'Oxford Formal Shirt',         'Classic Oxford weave formal shirt for office wear.',                  'https://placehold.co/600x800?text=Charcoal+Oxford',    'oxford,formal,men')
) AS p(brand_slug, category_slug, name, description, image_url, tags)
JOIN public.brands b     ON b.slug = p.brand_slug
JOIN public.categories c ON c.slug = p.category_slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.products x WHERE x.name = p.name AND x.brand_id = b.id
);

-- ---------------------------------------------------------------------------
-- 3. PRODUCT VARIANTS
-- ---------------------------------------------------------------------------
INSERT INTO public.product_variants
  (product_id, sku, size, color, color_hex, price_pkr, compare_price_pkr, stock, is_default)
SELECT
  pr.id,
  v.sku, v.size, v.color, v.color_hex,
  v.price_pkr::bigint, v.compare_price_pkr::bigint,
  v.stock::int, v.is_default::boolean
FROM (VALUES
  -- product_name, brand_slug, sku, size, color, hex, price, compare, stock, is_default
  ('Summer Lawn 3-Piece',        'alkaram-studio',   'AK-SL3P-PNK-S', 'S', 'Pink',        '#F4A0B0', '395000', '450000', '25', 'true'),
  ('Summer Lawn 3-Piece',        'alkaram-studio',   'AK-SL3P-PNK-M', 'M', 'Pink',        '#F4A0B0', '395000', '450000', '30', 'false'),
  ('Summer Lawn 3-Piece',        'alkaram-studio',   'AK-SL3P-PNK-L', 'L', 'Pink',        '#F4A0B0', '395000', '450000', '20', 'false'),

  ('Embroidered Chiffon Suit',   'alkaram-studio',   'AK-ECS-BLU-M',  'M', 'Navy',        '#1B2A6B', '720000', '800000', '15', 'true'),
  ('Embroidered Chiffon Suit',   'alkaram-studio',   'AK-ECS-BLU-L',  'L', 'Navy',        '#1B2A6B', '720000', '800000', '12', 'false'),

  ('Ittehad Lawn 2-Piece',       'gul-ahmed',        'GA-IL2P-GRN-S', 'S', 'Sage Green',  '#8FAF8A', '285000', '320000', '40', 'true'),
  ('Ittehad Lawn 2-Piece',       'gul-ahmed',        'GA-IL2P-GRN-M', 'M', 'Sage Green',  '#8FAF8A', '285000', '320000', '35', 'false'),
  ('Ittehad Lawn 2-Piece',       'gul-ahmed',        'GA-IL2P-GRN-L', 'L', 'Sage Green',  '#8FAF8A', '285000', '320000', '22', 'false'),

  ('Khaddar Kurta',              'khaadi',           'KH-KK-WHT-S',   'S', 'White',       '#FFFFFF', '189500', NULL,      '50', 'true'),
  ('Khaddar Kurta',              'khaadi',           'KH-KK-WHT-M',   'M', 'White',       '#FFFFFF', '189500', NULL,      '45', 'false'),
  ('Khaddar Kurta',              'khaadi',           'KH-KK-WHT-L',   'L', 'White',       '#FFFFFF', '189500', NULL,      '30', 'false'),

  ('Embroidered Lawn Shirt',     'khaadi',           'KH-ELS-TER-S',  'S', 'Teal',        '#2BBBAD', '245000', '275000', '20', 'true'),
  ('Embroidered Lawn Shirt',     'khaadi',           'KH-ELS-TER-M',  'M', 'Teal',        '#2BBBAD', '245000', '275000', '18', 'false'),

  ('Muzlin Stitched Suit',       'sana-safinaz',     'SS-MSS-BLK-S',  'S', 'Black',       '#000000', '895000', '1050000','10', 'true'),
  ('Muzlin Stitched Suit',       'sana-safinaz',     'SS-MSS-BLK-M',  'M', 'Black',       '#000000', '895000', '1050000', '8', 'false'),
  ('Muzlin Stitched Suit',       'sana-safinaz',     'SS-MSS-BLK-L',  'L', 'Black',       '#000000', '895000', '1050000', '6', 'false'),

  ('Nida Abaya',                 'sana-safinaz',     'SS-NA-BLK-S',   'S', 'Black',       '#000000', '650000', '750000', '20', 'true'),
  ('Nida Abaya',                 'sana-safinaz',     'SS-NA-BLK-M',   'M', 'Black',       '#000000', '650000', '750000', '15', 'false'),
  ('Nida Abaya',                 'sana-safinaz',     'SS-NA-NVY-M',   'M', 'Navy',        '#1B2A6B', '650000', '750000', '12', 'false'),

  ('Printed Lawn Shirt',         'sapphire',         'SAP-PLS-MUL-XS','XS','Multicolour', '#E91E63', '175000', '195000', '35', 'true'),
  ('Printed Lawn Shirt',         'sapphire',         'SAP-PLS-MUL-S', 'S', 'Multicolour', '#E91E63', '175000', '195000', '40', 'false'),
  ('Printed Lawn Shirt',         'sapphire',         'SAP-PLS-MUL-M', 'M', 'Multicolour', '#E91E63', '175000', '195000', '30', 'false'),

  ('J. Pret Shalwar Kameez',    'j-junaid-jamshed', 'JJ-PSK-WHT-S',  'S', 'White',       '#FFFFFF', '375000', '420000', '20', 'true'),
  ('J. Pret Shalwar Kameez',    'j-junaid-jamshed', 'JJ-PSK-WHT-M',  'M', 'White',       '#FFFFFF', '375000', '420000', '25', 'false'),
  ('J. Pret Shalwar Kameez',    'j-junaid-jamshed', 'JJ-PSK-WHT-L',  'L', 'White',       '#FFFFFF', '375000', '420000', '18', 'false'),

  ('J. Embroidered Kurta Suit', 'j-junaid-jamshed', 'JJ-EKS-CRM-M',  'M', 'Cream',       '#FFF8E7', '850000', '950000',  '8', 'true'),
  ('J. Embroidered Kurta Suit', 'j-junaid-jamshed', 'JJ-EKS-CRM-L',  'L', 'Cream',       '#FFF8E7', '850000', '950000',  '6', 'false'),

  ('Linen Casual Shirt',         'charcoal',         'CH-LCS-KHK-S',  'S', 'Khaki',       '#C3A882', '225000', NULL,      '30', 'true'),
  ('Linen Casual Shirt',         'charcoal',         'CH-LCS-KHK-M',  'M', 'Khaki',       '#C3A882', '225000', NULL,      '35', 'false'),
  ('Linen Casual Shirt',         'charcoal',         'CH-LCS-KHK-L',  'L', 'Khaki',       '#C3A882', '225000', NULL,      '25', 'false'),

  ('Oxford Formal Shirt',        'charcoal',         'CH-OFS-BLU-S',  'S', 'Light Blue',  '#A8C8E8', '285000', '320000', '20', 'true'),
  ('Oxford Formal Shirt',        'charcoal',         'CH-OFS-BLU-M',  'M', 'Light Blue',  '#A8C8E8', '285000', '320000', '22', 'false'),
  ('Oxford Formal Shirt',        'charcoal',         'CH-OFS-WHT-M',  'M', 'White',       '#FFFFFF', '285000', '320000', '18', 'false')
) AS v(product_name, brand_slug, sku, size, color, color_hex, price_pkr, compare_price_pkr, stock, is_default)
JOIN public.brands   b  ON b.slug = v.brand_slug
JOIN public.products pr ON pr.name = v.product_name AND pr.brand_id = b.id
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_variants x WHERE x.sku = v.sku
);
