-- DPD Agro Fresh — Add Baby Corn, Broccoli, and Iceberg Lettuce
-- Run this script once in the Supabase SQL Editor.
-- Safe and idempotent: inserts only if the slug does not already exist,
-- and does not modify any existing products.

WITH target_category AS (
  SELECT id
  FROM public.categories
  WHERE slug = 'exotic-vegetables'
  LIMIT 1
)
INSERT INTO public.products (
  name,
  slug,
  description,
  category_id,
  is_available,
  image_url,
  min_order_quantity,
  unit,
  price,
  origin,
  packaging
)
SELECT
  p.name,
  p.slug,
  p.description,
  tc.id,
  true,
  NULL,
  100,
  'kg',
  p.price,
  'India',
  'Bulk'
FROM target_category tc
CROSS JOIN (
  VALUES
    (
      'Baby Corn',
      'baby-corn',
      'Fresh, tender peeled baby corn with a naturally sweet crunch and uniform size. Graded daily for bulk supply to hotels, restaurants, catering kitchens, and retailers.',
      0
    ),
    (
      'Broccoli',
      'broccoli',
      'Farm-fresh green broccoli with tightly packed florets, crisp stems, and vibrant color. Sorted daily for hotels, restaurants, cloud kitchens, and health-focused menus.',
      0
    ),
    (
      'Iceberg Lettuce',
      'iceberg',
      'Crisp, tightly headed iceberg lettuce with refreshing watery crunch and clean pale-green leaves. Ideal for burgers, wraps, salads, cafes, and hotel kitchens.',
      0
    )
) AS p(name, slug, description, price)
ON CONFLICT (slug) DO NOTHING;

-- Note: Update each product's base price and zone-wise prices in Admin Panel -> Products & Daily Pricing.
