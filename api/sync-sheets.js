/**
 * api/sync-sheets.js — Vercel Serverless Function (Node.js runtime).
 *
 * Membaca rentang 'Stok Tersedia'!A2:N dari Google Sheets via API v4
 * (service account), lalu upsert ke tabel `products` dan `product_variants`
 * di Supabase. Kolom yang dibaca:
 *   A=Key, B=Name, C=Category, D=Variant, E=Brand, G=Sell Price, N=Stok Sisa
 *
 * Aturan penting:
 *  - Baris dengan Key yang sama digroup menjadi satu produk (berdasar Name)
 *    beserta variannya; min/max price & total stock dihitung dari varian.
 *  - photo_url milik admin TIDAK pernah ditimpa: hanya produk yang belum
 *    punya foto (photo_url kosong) yang diisi foto dari sheet, dan produk
 *    dengan photo_source='admin' dilewati sama sekali untuk kolom foto.
 *  - Setiap eksekusi dicatat ke tabel sync_logs (status success/error).
 *
 * Otentikasi (dua mode):
 *  - Otomatis (GitHub Actions cron): header "Authorization: Bearer <CRON_SECRET>"
 *  - Manual (dari halaman admin): header "x-admin-token: <supabase access token>"
 *    yang diverifikasi langsung ke Supabase Auth.
 *
 * Environment variables yang wajib diset di Vercel:
 *   GOOGLE_SHEET_ID, GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY,
 *   CRON_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */
import { google } from 'googleapis';
import { createClient } from '@supabase/supabase-js';

const RANGE = "'Stok Tersedia'!A2:N";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-token',
};

export default async function handler(req, res) {
  // Vercel memakai objek response Node biasa (bukan Express): pakai setHeader.
  Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  let triggerType;
  try {
    triggerType = await authorize(req, supabaseAdmin);
  } catch (err) {
    return res.status(401).json({ error: err.message });
  }

  let syncedCount = 0;
  try {
    const rows = await fetchSheetRows();
    syncedCount = await upsertRows(rows, supabaseAdmin);
    await logSync(supabaseAdmin, 'success', triggerType, syncedCount, null);
    return res
      .status(200)
      .json({ ok: true, items_synced: syncedCount, message: 'Sinkronisasi berhasil' });
  } catch (err) {
    await logSync(
      supabaseAdmin,
      'error',
      triggerType,
      syncedCount,
      err.message
    ).catch(() => {});
    return res.status(500).json({ error: err.message });
  }
}

/* ------------------------------------------------------------------ */
/* Otentikasi                                                          */
/* ------------------------------------------------------------------ */

/** Mengembalikan jenis pemicu: 'auto' (cron) atau 'manual' (admin). */
async function authorize(req, supabaseAdmin) {
  const cronHeader = req.headers['authorization'] || '';
  if (process.env.CRON_SECRET && cronHeader === `Bearer ${process.env.CRON_SECRET}`) {
    return 'auto';
  }
  const adminToken = req.headers['x-admin-token'];
  if (adminToken) {
    const { data, error } = await supabaseAdmin.auth.getUser(adminToken);
    if (error || !data?.user) throw new Error('Token admin tidak valid');
    return 'manual';
  }
  throw new Error('Tidak memiliki izin: kirim CRON_SECRET atau x-admin-token');
}

/* ------------------------------------------------------------------ */
/* Google Sheets                                                       */
/* ------------------------------------------------------------------ */

async function fetchSheetRows() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_CLIENT_EMAIL,
    key: (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
  const sheets = google.sheets({ version: 'v4', auth });
  const { data } = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: RANGE,
    // Ambil angka mentah (30000), bukan teks berformat Indonesia ("30.000").
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const rows = data.values || [];
  // A=0 Key, B=1 Name, C=2 Category, D=3 Variant, E=4 Brand,
  // G=6 Sell Price, N=13 Stok Sisa
  return rows
    .map((r) => ({
      key: String(r[0] ?? '').trim(),
      name: String(r[1] ?? '').trim(),
      category: String(r[2] ?? '').trim(),
      variant: String(r[3] ?? '').trim(),
      brand: String(r[4] ?? '').trim(),
      price: parseNumber(r[6]),
      stock: parseNumber(r[13]),
    }))
    .filter((r) => r.key && r.name);
}

function parseNumber(v) {
  if (v === undefined || v === null || v === '') return 0;
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  // Format Indonesia: titik = pemisah ribuan, koma = desimal ("1.455.000", "2,5").
  const n = Number(String(v).replace(/[^\d,-]/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

/* ------------------------------------------------------------------ */
/* Upsert ke Supabase                                                  */
/* ------------------------------------------------------------------ */

async function upsertRows(rows, supabaseAdmin) {
  // Group per produk (name), kumpulkan varian per baris sheet.
  const products = new Map();
  for (const r of rows) {
    if (!products.has(r.name)) {
      products.set(r.name, {
        name: r.name,
        category: r.category,
        brand: r.brand,
        variants: [],
      });
    }
    products.get(r.name).variants.push({
      key: r.key,
      variant_name: r.variant || 'Standar',
      sell_price: r.price,
      stock: r.stock,
    });
  }

  const now = new Date().toISOString();
  const names = [...products.keys()];

  // Ambil foto & sumber foto yang sudah ada agar foto admin tidak tertimpa.
  const { data: existing, error: readErr } = await supabaseAdmin
    .from('products')
    .select('name, photo_url, photo_source, is_published')
    .in('name', names);
  if (readErr) throw readErr;
  const existingMap = new Map((existing || []).map((p) => [p.name, p]));

  let count = 0;

  for (const p of products.values()) {
    const prices = p.variants
      .map((v) => v.sell_price)
      .filter((n) => n > 0);
    const totalStock = p.variants.reduce((s, v) => s + (v.stock || 0), 0);
    const prev = existingMap.get(p.name);

    const productRow = {
      name: p.name,
      category: p.category,
      brand: p.brand,
      min_price: prices.length ? Math.min(...prices) : null,
      max_price: prices.length ? Math.max(...prices) : null,
      total_stock: totalStock,
      updated_at: now,
      // Pertahankan status publish yang sudah diatur admin.
      is_published: prev ? prev.is_published : true,
      // Jangan pernah menimpa foto milik admin; isi hanya bila belum ada.
      ...(prev && prev.photo_source === 'admin'
        ? {}
        : { photo_source: 'sheet' }),
    };

    const { error: upsertErr } = await supabaseAdmin
      .from('products')
      .upsert(productRow, { onConflict: 'name' });
    if (upsertErr) throw upsertErr;

    const { error: variantErr } = await supabaseAdmin
      .from('product_variants')
      .upsert(
        p.variants.map((v) => ({
          key: v.key,
          product_name: p.name,
          variant_name: v.variant_name,
          sell_price: v.sell_price,
          stock: v.stock,
          updated_at: now,
        })),
        { onConflict: 'key' }
      );
    if (variantErr) throw variantErr;

    count += p.variants.length;
  }

  return count;
}

async function logSync(supabaseAdmin, status, triggerType, items, message) {
  await supabaseAdmin.from('sync_logs').insert({
    trigger_type: triggerType,
    items_synced: items,
    status,
    message: message || `Sinkronisasi Google Sheets berhasil (${items} item)`,
  });
}
