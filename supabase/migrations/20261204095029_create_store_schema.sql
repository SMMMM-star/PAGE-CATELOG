/*
# Create Threads & Petals storefront schema

1. Purpose
This migration creates the database for the Threads & Petals storefront.
The current frontend ships with sample data in code; these tables mirror
that data layer one-to-one so the frontend can be switched to the
database without any type changes, and so the admin panel can be built
on the same tables later.

2. New Tables
- `categories` — product categories (Bracelets, Flowers, Decor).
  Columns: id (uuid), name, slug (unique), sort_order.
- `products` — catalog products.
  Columns: id (uuid), name, slug (unique), description, price (integer,
  whole rupees), compare_at_price (nullable integer), category_id
  (nullable FK to categories), images (text array of URLs), options
  (text array, e.g. colour names), stock_quantity (nullable integer —
  null means not tracked, e.g. made-to-order), status ('available',
  'sold_out' or 'made_to_order'), is_featured, is_active, sort_order,
  created_at.
- `store_settings` — single-row store configuration.
  Columns: id (uuid), store_name, tagline, whatsapp_number,
  instagram_handle, email, upi_id, shipping_fee (integer),
  free_shipping_above (nullable integer), cod_enabled (boolean),
  about_text. Only one row is kept (guarded by a check + unique index
  on a constant).
- `orders` — one row per customer order.
  Columns: id (uuid), order_number (unique, e.g. ORD-1234), customer
  fields (name, phone, email nullable, address, city, state, pincode,
  notes nullable), payment_method ('cod' or 'upi'), subtotal, shipping,
  total (integers), status (default 'pending', for the admin panel to
  advance), created_at.
- `order_items` — line items belonging to an order (cascade delete with
  the order).
  Columns: id (uuid), order_id (FK to orders), product_id (nullable —
  kept even if a product is later deleted), product_name, option
  (nullable colour/variant), price (integer, unit price at purchase
  time), quantity (integer, 1–10).

3. Seeded data
- 3 categories and 9 products (same content as the frontend sample
  data), inserted with FIXED uuids so re-running or rebuilding the
  project keeps stable references.
- 1 store_settings row with the sample contact/shipping configuration.

4. Security (Row Level Security)
- RLS is ENABLED on all five tables.
- Catalog tables (`categories`, `products`, `store_settings`) are
  intentionally public read-only: SELECT policies allow anon +
  authenticated, no write policies (only the service role / admin
  panel can modify catalog data).
- `orders` and `order_items` are write-only for the storefront: anon +
  authenticated may INSERT (so guests can place orders) but cannot
  SELECT anyone's orders — order history/confirmation stays with the
  admin backend. No UPDATE/DELETE policies.
- Grants: SELECT on catalog tables to anon + authenticated (+service_role);
  INSERT on orders/order_items to anon + authenticated (+service_role);
  service_role additionally gets full CRUD on everything for the future
  admin panel/backend. Functions default-granted to PUBLIC are not used
  here.

5. Important notes
- No auth is added; the app is single-tenant with no user accounts, so
  no user_id columns or auth.uid() checks exist.
- Prices are integers in whole rupees (no paise), matching the
  frontend's zero-decimal currency formatting.
- The status column is constrained by a CHECK so bad values are
  rejected at the database level.
*/

-- 1. Tables -----------------------------------------------------------------

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  price integer NOT NULL CHECK (price >= 0),
  compare_at_price integer CHECK (compare_at_price IS NULL OR compare_at_price > 0),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  images text[] NOT NULL DEFAULT '{}',
  options text[] NOT NULL DEFAULT '{}',
  stock_quantity integer CHECK (stock_quantity IS NULL OR stock_quantity >= 0),
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold_out', 'made_to_order')),
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS store_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  is_singleton boolean NOT NULL DEFAULT true UNIQUE CHECK (is_singleton),
  store_name text NOT NULL,
  tagline text NOT NULL DEFAULT '',
  whatsapp_number text NOT NULL,
  instagram_handle text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  upi_id text NOT NULL DEFAULT '',
  shipping_fee integer NOT NULL DEFAULT 0 CHECK (shipping_fee >= 0),
  free_shipping_above integer CHECK (free_shipping_above IS NULL OR free_shipping_above >= 0),
  cod_enabled boolean NOT NULL DEFAULT true,
  about_text text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  notes text,
  payment_method text NOT NULL CHECK (payment_method IN ('cod', 'upi')),
  subtotal integer NOT NULL CHECK (subtotal >= 0),
  shipping integer NOT NULL DEFAULT 0 CHECK (shipping >= 0),
  total integer NOT NULL CHECK (total >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid,
  product_name text NOT NULL,
  option text,
  price integer NOT NULL CHECK (price >= 0),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 10)
);

-- 2. Indexes ----------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active_sort ON products(is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- 3. Row Level Security -----------------------------------------------------

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Catalog: intentionally public read-only (single-tenant storefront, no auth).
DROP POLICY IF EXISTS "Public can read categories" ON categories;
CREATE POLICY "Public can read categories" ON categories
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read products" ON products;
CREATE POLICY "Public can read products" ON products
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read store settings" ON store_settings;
CREATE POLICY "Public can read store settings" ON store_settings
FOR SELECT TO anon, authenticated USING (true);

-- Orders: guests may place orders (INSERT) but never read them back.
DROP POLICY IF EXISTS "Anyone can place orders" ON orders;
CREATE POLICY "Anyone can place orders" ON orders
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can add order items" ON order_items;
CREATE POLICY "Anyone can add order items" ON order_items
FOR INSERT TO anon, authenticated WITH CHECK (true);

-- 4. Grants -----------------------------------------------------------------

GRANT SELECT ON categories, products, store_settings TO anon, authenticated;
GRANT INSERT ON orders, order_items TO anon, authenticated;

-- Backend / admin panel (service role bypasses RLS but still needs grants).
GRANT SELECT, INSERT, UPDATE, DELETE ON categories, products, store_settings, orders, order_items TO service_role;

-- 5. Seed data ---------------------------------------------------------------

INSERT INTO categories (id, name, slug, sort_order) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Bracelets', 'bracelets', 1),
  ('22222222-2222-2222-2222-222222222222', 'Flowers', 'flowers', 2),
  ('33333333-3333-3333-3333-333333333333', 'Decor', 'decor', 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (
  id, name, slug, description, price, compare_at_price, category_id,
  images, options, stock_quantity, status, is_featured, is_active, sort_order, created_at
) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Terracotta Bead Bracelet', 'terracotta-bead-bracelet',
   'Handwoven on cotton thread with terracotta and wooden beads. Each bracelet is strung and knotted by hand in our Kochi studio, so no two are exactly alike.',
   249, 349, '11111111-1111-1111-1111-111111111111',
   ARRAY['https://picsum.photos/seed/terracotta-bead-bracelet-1/800/800','https://picsum.photos/seed/terracotta-bead-bracelet-2/800/800','https://picsum.photos/seed/terracotta-bead-bracelet-3/800/800'],
   ARRAY['Ivory','Rust Red','Mustard'], 12, 'available', true, true, 1, '2026-01-10T09:00:00Z'),

  ('a1000000-0000-0000-0000-000000000002', 'Kota Doria Wrap Bracelet', 'kota-doria-wrap-bracelet',
   'A double-wrap bracelet made from scraps of handloom Kota Doria fabric, braided around a soft cotton cord. Lightweight, adjustable and kind to the skin.',
   199, NULL, '11111111-1111-1111-1111-111111111111',
   ARRAY['https://picsum.photos/seed/kota-doria-wrap-bracelet-1/800/800','https://picsum.photos/seed/kota-doria-wrap-bracelet-2/800/800'],
   ARRAY['Teal','Indigo'], 8, 'available', true, true, 2, '2026-01-18T09:00:00Z'),

  ('a1000000-0000-0000-0000-000000000003', 'Kanjivaram Silk Thread Bangles', 'kanjivaram-silk-thread-bangles',
   'A trio of bangles wrapped in genuine Kanjivaram silk yarn in jewel tones. Sold as a set of three, sized for most wrists.',
   399, 499, '11111111-1111-1111-1111-111111111111',
   ARRAY['https://picsum.photos/seed/kanjivaram-silk-thread-bangles-1/800/800','https://picsum.photos/seed/kanjivaram-silk-thread-bangles-2/800/800','https://picsum.photos/seed/kanjivaram-silk-thread-bangles-3/800/800'],
   ARRAY[]::text[], NULL, 'made_to_order', false, true, 3, '2026-02-02T09:00:00Z'),

  ('a1000000-0000-0000-0000-000000000004', 'Handloom Cotton Rose', 'handloom-cotton-rose',
   'A single forever rose, petal by petal, from handloom cotton fabric on a wired stem. Never wilts, never needs water.',
   149, NULL, '22222222-2222-2222-2222-222222222222',
   ARRAY['https://picsum.photos/seed/handloom-cotton-rose-1/800/800','https://picsum.photos/seed/handloom-cotton-rose-2/800/800'],
   ARRAY['Muted Pink','Deep Red','Off White'], 20, 'available', true, true, 4, '2026-02-10T09:00:00Z'),

  ('a1000000-0000-0000-0000-000000000005', 'Marigold Fabric Flower Bunch', 'marigold-fabric-flower-bunch',
   'A bunch of five full-bodied marigolds in festive handloom yellows and oranges. Perfect for pooja rooms, vases or gift wrapping.',
   449, 549, '22222222-2222-2222-2222-222222222222',
   ARRAY['https://picsum.photos/seed/marigold-fabric-flower-bunch-1/800/800','https://picsum.photos/seed/marigold-fabric-flower-bunch-2/800/800'],
   ARRAY[]::text[], 0, 'sold_out', false, true, 5, '2026-02-20T09:00:00Z'),

  ('a1000000-0000-0000-0000-000000000006', 'Bridal Bouquet (Made to Order)', 'bridal-bouquet-made-to-order',
   'A keepsake bouquet of 12 fabric blooms in your palette, wrapped in raw silk ribbon. Made over 5–7 days; we confirm colours with you on WhatsApp before starting.',
   1099, NULL, '22222222-2222-2222-2222-222222222222',
   ARRAY['https://picsum.photos/seed/bridal-bouquet-made-to-order-1/800/800','https://picsum.photos/seed/bridal-bouquet-made-to-order-2/800/800','https://picsum.photos/seed/bridal-bouquet-made-to-order-3/800/800'],
   ARRAY['Blush Palette','Earth Palette'], NULL, 'made_to_order', true, true, 6, '2026-03-01T09:00:00Z'),

  ('a1000000-0000-0000-0000-000000000007', 'Patchwork Fabric Wall Hanging', 'patchwork-fabric-wall-hanging',
   'A 45cm wall hanging stitched from leftover handloom patches on a natural wood dowel. Every piece is a one-off.',
   699, 849, '33333333-3333-3333-3333-333333333333',
   ARRAY['https://picsum.photos/seed/patchwork-fabric-wall-hanging-1/800/800','https://picsum.photos/seed/patchwork-fabric-wall-hanging-2/800/800'],
   ARRAY[]::text[], 5, 'available', true, true, 7, '2026-03-08T09:00:00Z'),

  ('a1000000-0000-0000-0000-000000000008', 'Block Print Table Runner', 'block-print-table-runner',
   'A 1.5m table runner in cotton handloom with hand-carved block prints along the border. Machine washable, made to soften with age.',
   549, NULL, '33333333-3333-3333-3333-333333333333',
   ARRAY['https://picsum.photos/seed/block-print-table-runner-1/800/800','https://picsum.photos/seed/block-print-table-runner-2/800/800'],
   ARRAY['Indigo','Madder Red'], 9, 'available', false, true, 8, '2026-03-15T09:00:00Z'),

  ('a1000000-0000-0000-0000-000000000009', 'Woven Basket Planter Set', 'woven-basket-planter-set',
   'A set of two fabric-wrapped basket planters in natural jute tones. Fits 4–6 inch pots, lines included.',
   599, 749, '33333333-3333-3333-3333-333333333333',
   ARRAY['https://picsum.photos/seed/woven-basket-planter-set-1/800/800','https://picsum.photos/seed/woven-basket-planter-set-2/800/800','https://picsum.photos/seed/woven-basket-planter-set-3/800/800'],
   ARRAY['Small + Large','Medium Pair'], 6, 'available', true, true, 9, '2026-03-22T09:00:00Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO store_settings (
  id, store_name, tagline, whatsapp_number, instagram_handle, email,
  upi_id, shipping_fee, free_shipping_above, cod_enabled, about_text
) VALUES (
  'b1000000-0000-0000-0000-000000000001',
  'Threads & Petals',
  'Handmade handloom bracelets, fabric flowers & home decor from India',
  '919999999999',
  'threadsandpetals',
  'hello@threadsandpetals.in',
  'yourname@upi',
  60,
  999,
  true,
  'Threads & Petals is a two-woman studio in Kochi, Kerala. We buy handloom fabric directly from weaver cooperatives in Kerala and Karnataka, then cut, stitch and weave it into bracelets, flowers and pieces for your home — everything by hand, in small batches. Nothing is mass produced, and offcuts are turned into petals, not landfill.'
)
ON CONFLICT (id) DO NOTHING;
