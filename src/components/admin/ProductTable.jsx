/**
 * ProductTable.jsx — Tabel kelola produk untuk admin.
 *
 * Fitur per baris:
 *  - Toggle is_published (produk langsung tampil/hilang dari katalog publik).
 *  - Upload foto ke Supabase Storage bucket "product-photos"; setelah
 *    berhasil, kolom photo_source otomatis diset 'admin' agar foto tidak
 *    tertimpa oleh sync Google Sheets berikutnya.
 */
import { useState } from 'react';
import { Upload, Loader2, ImageIcon } from 'lucide-react';
import { uploadProductPhoto, updateProductPublished } from '@/lib/data';
import { formatPriceRange } from '@/utils/format';
import { isSupabaseConfigured } from '@/lib/supabase';

function StockPill({ stock }) {
  const out = stock <= 0;
  const low = stock > 0 && stock <= 2;
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        out
          ? 'bg-ink/5 text-ink/60'
          : low
            ? 'bg-magenta-soft text-magenta'
            : 'bg-cyan-soft text-cyan-brand'
      }`}
    >
      {stock} pcs
    </span>
  );
}

export default function ProductTable({ products, onRefresh }) {
  const [busyName, setBusyName] = useState(null);
  const [photoMsg, setPhotoMsg] = useState(null);

  const handleToggle = async (product) => {
    setBusyName(product.name);
    try {
      await updateProductPublished(product.name, !product.is_published);
      onRefresh?.();
    } catch (err) {
      alert('Gagal mengubah status: ' + err.message);
    } finally {
      setBusyName(null);
    }
  };

  const handleUpload = async (product, file) => {
    if (!file) return;
    if (!isSupabaseConfigured) {
      setPhotoMsg({
        type: 'error',
        text: 'Upload foto membutuhkan koneksi Supabase.',
      });
      return;
    }
    setBusyName(product.name);
    setPhotoMsg(null);
    try {
      await uploadProductPhoto(product.name, file);
      setPhotoMsg({ type: 'ok', text: `Foto ${product.name} diperbarui.` });
      onRefresh?.();
    } catch (err) {
      setPhotoMsg({ type: 'error', text: 'Upload gagal: ' + err.message });
    } finally {
      setBusyName(null);
    }
  };

  return (
    <div className="rounded-2xl bg-surface p-5 shadow-card sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold">
        <ImageIcon className="h-4 w-4 text-cyan-brand" />
        Kelola Produk ({products.length})
      </h2>
      <p className="mt-0.5 text-xs text-ink/50">
        Upload foto langsung menandai produk sebagai sumber "admin" sehingga
        tidak ditimpa sync Google Sheets.
      </p>

      {photoMsg && (
        <p
          className={`mt-3 rounded-xl px-4 py-2.5 text-sm font-medium ${
            photoMsg.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-magenta-soft text-magenta'
          }`}
        >
          {photoMsg.text}
        </p>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-black/5 text-[11px] uppercase tracking-wider text-ink/40">
              <th className="pb-2 pr-3 font-semibold">Produk</th>
              <th className="pb-2 pr-3 font-semibold">Brand</th>
              <th className="pb-2 pr-3 font-semibold">Kategori</th>
              <th className="pb-2 pr-3 font-semibold">Harga</th>
              <th className="pb-2 pr-3 font-semibold">Stok</th>
              <th className="pb-2 pr-3 font-semibold">Foto</th>
              <th className="pb-2 pr-3 text-center font-semibold">Tayang</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {products.map((p) => {
              const busy = busyName === p.name;
              return (
                <tr key={p.name} className="align-middle">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-canvas">
                        {p.photo_url && (
                          <img
                            src={p.photo_url}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <span className="max-w-[220px] truncate font-medium">
                        {p.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-ink/70">{p.brand}</td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-cyan-soft px-2.5 py-1 text-[11px] font-semibold text-cyan-brand">
                      {p.category}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-ink/70">
                    {formatPriceRange(p.min_price, p.max_price)}
                  </td>
                  <td className="py-3 pr-3">
                    <StockPill stock={p.total_stock} />
                  </td>
                  <td className="py-3 pr-3">
                    <label
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-black/10 px-3 py-1.5 text-xs font-semibold text-ink/70 transition hover:border-cyan-brand hover:text-cyan-brand ${
                        busy ? 'pointer-events-none opacity-50' : ''
                      }`}
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      {p.photo_source === 'admin' ? 'Ganti' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          handleUpload(p, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {p.photo_source === 'admin' && (
                      <span className="ml-2 text-[10px] font-semibold uppercase text-magenta">
                        admin
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-3 text-center">
                    <button
                      onClick={() => handleToggle(p)}
                      disabled={busy}
                      role="switch"
                      aria-checked={p.is_published}
                      aria-label={`Toggle tayang ${p.name}`}
                      className={`relative h-6 w-11 rounded-full transition ${
                        p.is_published ? 'bg-emerald-500' : 'bg-ink/20'
                      } ${busy ? 'opacity-50' : ''}`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                          p.is_published ? 'left-[22px]' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
