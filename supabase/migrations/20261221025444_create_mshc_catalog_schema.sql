/*
# Create MSHC Multi Brand Store catalog schema

1. New Tables
- `products`: katalog produk, primary key `name` (text). Kolom: category, brand,
  min_price, max_price, total_stock, description, photo_url, gallery_urls (text array),
  photo_source ('admin' | 'sheet'), is_published (boolean), updated_at.
- `product_variants`: varian/ukuran per produk, primary key `key` (text dari Google Sheet).
  Kolom: product_name (FK ke products.name, ON DELETE CASCADE), variant_name, sell_price,
  stock, updated_at.
- `sync_logs`: riwayat sinkronisasi Google Sheets. Kolom: id (identity), trigger_type
  ('auto'|'manual'), items_synced, status ('success'|'error'), message, created_at.
- `site_settings`: pengaturan toko, primary key `key` ('announcement_text',
  'whatsapp_number'), value, updated_at.

2. Security
- RLS diaktifkan pada semua tabel.
- Publik (anon): hanya bisa membaca produk yang is_published = true beserta variannya,
  dan membaca site_settings (teks pengumuman + nomor WhatsApp memang untuk publik).
- Admin (authenticated): bisa membaca semua baris, mengubah produk (publish toggle,
  foto), mengubah varian, dan mengubah site_settings.
- sync_logs hanya bisa dibaca oleh authenticated; penulisannya lewat service_role
  (serverless sync function).
- Semua grant diberikan eksplisit sesuai operasi aplikasi, termasuk service_role.
- Storage bucket publik `product-photos` dibuat untuk foto produk; upload/update/delete
  hanya untuk authenticated.

3. Seed Data
- Hanya 2 baris site_settings awal. Produk & varian diisi oleh sinkronisasi Google Sheets
  ('Stok Tersedia'); aplikasi memakai data dummy bila Supabase belum dikonfigurasi.
*/

CREATE TABLE IF NOT EXISTS products (
  name text PRIMARY KEY,
  category text,
  brand text,
  min_price numeric,
  max_price numeric,
  total_stock integer DEFAULT 0,
  description text,
  photo_url text,
  gallery_urls text[] DEFAULT '{}',
  photo_source text DEFAULT 'sheet' CHECK (photo_source IN ('admin', 'sheet')),
  is_published boolean DEFAULT true,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_variants (
  key text PRIMARY KEY,
  product_name text NOT NULL REFERENCES products(name) ON DELETE CASCADE,
  variant_name text NOT NULL,
  sell_price numeric,
  stock integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sync_logs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  trigger_type text DEFAULT 'manual' CHECK (trigger_type IN ('auto', 'manual')),
  items_synced integer DEFAULT 0,
  status text DEFAULT 'success' CHECK (status IN ('success', 'error')),
  message text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_settings (
  key text PRIMARY KEY,
  value text,
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_variants_product_name
  ON product_variants(product_name);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON products TO authenticated;
GRANT SELECT ON product_variants TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON product_variants TO authenticated;
GRANT SELECT ON sync_logs TO authenticated;
GRANT SELECT ON sync_logs TO service_role;
GRANT INSERT ON sync_logs TO service_role;
GRANT USAGE ON SEQUENCE sync_logs_id_seq TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON products TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON product_variants TO service_role;
GRANT SELECT, UPDATE ON site_settings TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read published products" ON products;
CREATE POLICY "Public can read published products"
ON products FOR SELECT
TO anon, authenticated
USING (is_published = true OR auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can insert products" ON products;
CREATE POLICY "Admin can insert products"
ON products FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can update products" ON products;
CREATE POLICY "Admin can update products"
ON products FOR UPDATE
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can delete products" ON products;
CREATE POLICY "Admin can delete products"
ON products FOR DELETE
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Public can read variants of published products" ON product_variants;
CREATE POLICY "Public can read variants of published products"
ON product_variants FOR SELECT
TO anon, authenticated
USING (
  auth.uid() IS NOT NULL
  OR EXISTS (
    SELECT 1 FROM products
    WHERE products.name = product_variants.product_name
      AND products.is_published = true
  )
);

DROP POLICY IF EXISTS "Admin can insert variants" ON product_variants;
CREATE POLICY "Admin can insert variants"
ON product_variants FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can update variants" ON product_variants;
CREATE POLICY "Admin can update variants"
ON product_variants FOR UPDATE
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can delete variants" ON product_variants;
CREATE POLICY "Admin can delete variants"
ON product_variants FOR DELETE
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can read sync logs" ON sync_logs;
CREATE POLICY "Admin can read sync logs"
ON sync_logs FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Public can read site settings" ON site_settings;
CREATE POLICY "Public can read site settings"
ON site_settings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admin can update site settings" ON site_settings;
CREATE POLICY "Admin can update site settings"
ON site_settings FOR UPDATE
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

-- Storage bucket publik untuk foto produk
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-photos', 'product-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Admin can upload product photos" ON storage.objects;
CREATE POLICY "Admin can upload product photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-photos');

DROP POLICY IF EXISTS "Admin can update product photos" ON storage.objects;
CREATE POLICY "Admin can update product photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'product-photos');

DROP POLICY IF EXISTS "Admin can delete product photos" ON storage.objects;
CREATE POLICY "Admin can delete product photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'product-photos');


INSERT INTO site_settings (key, value) VALUES
('announcement_text', 'GRAND OPENING! Gratis ongkir area Makassar untuk pembelian di atas Rp500.000'),
('whatsapp_number', '6281234567890')
ON CONFLICT (key) DO NOTHING;
