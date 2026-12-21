/**
 * ProductCard.jsx — Kartu produk di katalog publik.
 *
 * Menampilkan: foto square, badge stok (aturan dari brief: Stok Habis /
 * Sisa X pcs / Ready), tag kategori, brand, nama, rentang harga, dan tombol
 * CTA. Kartu bisa diklik untuk membuka ProductModal; tombol CTA membuka
 * modal juga (pemilihan varian tetap diperlukan sebelum pesan).
 */
import { getStockBadge, formatPriceRange } from '@/utils/format';

const badgeTones = {
  cyan: 'bg-cyan-soft text-cyan-brand border border-cyan-brand/20',
  magenta: 'bg-magenta-soft text-magenta border border-magenta/20',
  dark: 'bg-ink text-white border border-ink',
};

export default function ProductCard({ product, variants, onOpen }) {
  const badge = getStockBadge(product.total_stock);
  const outOfStock = product.total_stock <= 0;

  return (
    <article
      onClick={() => onOpen(product)}
      className="group cursor-pointer overflow-hidden rounded-2xl bg-surface shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-card-hover"
    >
      <div className="relative aspect-square overflow-hidden bg-canvas">
        {product.photo_url ? (
          <img
            src={product.photo_url}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
              outOfStock ? 'opacity-50 grayscale' : ''
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl font-bold text-ink/10">
            MSHC
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeTones[badge.tone]}`}
        >
          {badge.label}
        </span>

        <span className="absolute right-3 top-3 rounded-full border border-cyan-brand/20 bg-cyan-soft px-2.5 py-1 text-[11px] font-semibold text-cyan-brand">
          {product.category}
        </span>
      </div>

      <div className="p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-brand">
          {product.brand}
        </p>
        <h3 className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug">
          {product.name}
        </h3>
        <p className="mt-2 text-base font-bold text-ink">
          {formatPriceRange(product.min_price, product.max_price)}
        </p>

        <button
          className={`mt-3 w-full rounded-full py-2.5 text-sm font-semibold transition ${
            outOfStock
              ? 'border border-ink/15 bg-canvas text-ink/60'
              : 'bg-ink text-white group-hover:bg-magenta'
          }`}
        >
          {outOfStock ? 'Tanya Restock via WhatsApp' : 'Pesan Sekarang'}
        </button>
      </div>
    </article>
  );
}
