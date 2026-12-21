/**
 * format.js — Helper tampilan yang dipakai bersama oleh kartu produk,
 * modal detail, tombol CTA, dan panel admin.
 */

/** Format angka menjadi Rupiah, mis. 1899000 -> "Rp1.899.000". */
export function formatRupiah(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '-';
  return 'Rp' + n.toLocaleString('id-ID');
}

/** Format rentang harga produk: sama -> satu angka, beda -> "min - max". */
export function formatPriceRange(min, max) {
  const lo = Number(min);
  const hi = Number(max);
  if (!Number.isFinite(lo) && !Number.isFinite(hi)) return '-';
  if (lo === hi || !Number.isFinite(hi)) return formatRupiah(lo);
  if (!Number.isFinite(lo)) return formatRupiah(hi);
  return `${formatRupiah(lo)} - ${formatRupiah(hi)}`;
}

/**
 * Bangun link WhatsApp (wa.me) dengan pesan ter-encode.
 * @param {string} number Nomor tujuan format internasional tanpa "+", mis. "6281234567890".
 * @param {string} message Isi pesan otomatis (nama produk, varian, harga).
 */
export function getWaLink(number, message) {
  const digits = String(number || '').replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Susun template pesan pemesanan WhatsApp untuk satu varian produk. */
export function buildOrderMessage({ productName, variantName, price }) {
  const lines = [
    'Halo MSHC Multi Brand Store,',
    'Saya mau pesan produk berikut:',
    `Produk : ${productName}`,
    `Varian : ${variantName || '-'}`,
    `Harga  : ${formatRupiah(price)}`,
    '',
    'Apakah stoknya masih tersedia?',
  ];
  return lines.join('\n');
}

/** Pesan untuk produk habis: tanya restock tanpa menyebut varian tertentu. */
export function buildRestockMessage(productName) {
  return [
    'Halo MSHC Multi Brand Store,',
    `Saya mau tanya kapan stok "${productName}" restock kembali?`,
  ].join('\n');
}

/**
 * Tentukan badge stok berdasarkan jumlah stok (aturan dari brief):
 *   stock <= 0            -> "Stok Habis"  (warna gelap #1A1D24)
 *   0 < stock <= 2        -> "Sisa X pcs"  (magenta #E11383)
 *   stock > 2             -> "Ready"       (cyan #009FE3)
 */
export function getStockBadge(stock) {
  const s = Number(stock) || 0;
  if (s <= 0) return { label: 'Stok Habis', tone: 'dark' };
  if (s <= 2) return { label: `Sisa ${s} pcs`, tone: 'magenta' };
  return { label: 'Ready', tone: 'cyan' };
}
