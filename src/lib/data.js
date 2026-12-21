/**
 * data.js — Lapisan data tunggal untuk seluruh aplikasi.
 *
 * Semua fungsi mengembalikan bentuk data yang sama, baik sumbernya dari
 * Supabase maupun dari data dummy (ketika VITE_SUPABASE_URL belum diisi),
 * sehingga komponen UI tidak perlu tahu asal datanya.
 */
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  dummyProducts,
  dummyVariants,
  dummySyncLogs,
  dummySettings,
} from '@/data/dummy';

/** Ambil semua produk terpublikasi (untuk katalog publik). */
export async function fetchPublishedProducts() {
  if (!isSupabaseConfigured) return dummyProducts;
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_published', true)
    .order('name');
  if (error) throw error;
  return data || [];
}

/** Ambi SEMUA produk termasuk yang unpublished (untuk admin). */
export async function fetchAllProducts() {
  if (!isSupabaseConfigured) return dummyProducts;
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('name');
  if (error) throw error;
  return data || [];
}

/** Ambil varian milik satu produk berdasarkan nama produknya. */
export async function fetchVariantsByProduct(productName) {
  if (!isSupabaseConfigured)
    return dummyVariants.filter((v) => v.product_name === productName);
  const { data, error } = await supabase
    .from('product_variants')
    .select('*')
    .eq('product_name', productName)
    .order('variant_name');
  if (error) throw error;
  return data || [];
}

/** Ambi SEMUA varian sekaligus (dipakai katalog untuk badge & modal instan). */
export async function fetchAllVariants() {
  if (!isSupabaseConfigured) return dummyVariants;
  const { data, error } = await supabase
    .from('product_variants')
    .select('*')
    .order('variant_name');
  if (error) throw error;
  return data || [];
}

/** Ambil pengaturan situs (announcement_text & whatsapp_number) sebagai objek. */
export async function fetchSettings() {
  if (!isSupabaseConfigured) return dummySettings;
  const { data, error } = await supabase.from('site_settings').select('*');
  if (error) throw error;
  const map = {};
  (data || []).forEach((row) => {
    map[row.key] = row.value;
  });
  return map;
}

/** Simpan satu pengaturan (upsert per key). */
export async function saveSetting(key, value) {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw error;
}

/** Ambil 5 riwayat sinkronisasi terbaru. */
export async function fetchSyncLogs(limit = 5) {
  if (!isSupabaseConfigured) return dummySyncLogs.slice(0, limit);
  const { data, error } = await supabase
    .from('sync_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

/** Toggle status publikasi produk. */
export async function updateProductPublished(name, isPublished) {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase
    .from('products')
    .update({ is_published: isPublished, updated_at: new Date().toISOString() })
    .eq('name', name);
  if (error) throw error;
}

/**
 * Upload foto produk ke bucket "product-photos" lalu tandai produk sebagai
 * sumber foto 'admin' agar sync Google Sheets tidak menimpanya.
 * @returns {string} URL publik foto yang baru diunggah.
 */
export async function uploadProductPhoto(productName, file) {
  if (!isSupabaseConfigured)
    throw new Error('Upload foto membutuhkan koneksi Supabase.');
  const safeName = productName.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const path = `${safeName}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from('product-photos')
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage
    .from('product-photos')
    .getPublicUrl(path);
  const publicUrl = data?.publicUrl;
  const { error: updateError } = await supabase
    .from('products')
    .update({
      photo_url: publicUrl,
      photo_source: 'admin',
      updated_at: new Date().toISOString(),
    })
    .eq('name', productName);
  if (updateError) throw updateError;
  return publicUrl;
}

/**
 * Panggil endpoint serverless sinkronisasi Google Sheets.
 * Token otentikasi = access token sesi Supabase admin (header x-admin-token).
 */
export async function triggerSync(accessToken) {
  const res = await fetch('/api/sync-sheets', {
    method: 'POST',
    headers: { 'x-admin-token': accessToken },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Sync gagal (${res.status})`);
  }
  return res.json();
}
