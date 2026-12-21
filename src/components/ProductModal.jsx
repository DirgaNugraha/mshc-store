/**
 * ProductModal.jsx — Pop-up detail produk.
 *
 * Berisi: galeri foto (thumbnail utama + pilihan), deskripsi, pilihan
 * varian/size dari product_variants (stok 0 tampil coret & tidak bisa
 * dipilih), ringkasan pilihan, dan tombol "Pesan via WhatsApp" yang
 * membuka wa.me dengan pesan otomatis berisi produk + varian + harga.
 * Jika semua varian habis, tombol berubah jadi "Tanya Restock via WhatsApp".
 */
import { useEffect, useMemo, useState } from 'react';
import { X, Check, MessageCircle, PackageX } from 'lucide-react';
import {
  formatRupiah,
  getWaLink,
  buildOrderMessage,
  buildRestockMessage,
} from '@/utils/format';

export default function ProductModal({
  product,
  variants,
  whatsappNumber,
  onClose,
}) {
  const [selectedKey, setSelectedKey] = useState(null);
  const [activePhoto, setActivePhoto] = useState(0);

  // Reset pilihan setiap kali produk di dalam modal berganti.
  useEffect(() => {
    setSelectedKey(null);
    setActivePhoto(0);
  }, [product?.name]);

  // Tutup modal dengan tombol Escape.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const gallery = useMemo(
    () =>
      [product?.photo_url, ...(product?.gallery_urls || [])].filter(Boolean),
    [product]
  );

  const selected = variants.find((v) => v.key === selectedKey) || null;
  const availableVariants = variants.filter((v) => v.stock > 0);
  const allOutOfStock = variants.length > 0 && availableVariants.length === 0;

  if (!product) return null;

  const handleOrder = () => {
    const link = getWaLink(
      whatsappNumber,
      buildOrderMessage({
        productName: product.name,
        variantName: selected?.variant_name,
        price: selected?.sell_price,
      })
    );
    window.open(link, '_blank', 'noopener');
  };

  const handleRestock = () => {
    const link = getWaLink(
      whatsappNumber,
      buildRestockMessage(product.name)
    );
    window.open(link, '_blank', 'noopener');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-surface shadow-2xl sm:rounded-3xl"
      >
        <button
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-4 top-4 z-10 rounded-full bg-surface/90 p-2 text-ink shadow-card transition hover:bg-canvas"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid flex-1 overflow-y-auto md:grid-cols-2">
          {/* Galeri foto */}
          <div className="bg-canvas p-4">
            <div className="aspect-square overflow-hidden rounded-2xl bg-surface">
              {gallery[activePhoto] ? (
                <img
                  src={gallery[activePhoto]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-4xl font-bold text-ink/10">
                  MSHC
                </div>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
                {gallery.map((url, i) => (
                  <button
                    key={url + i}
                    onClick={() => setActivePhoto(i)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      i === activePhoto
                        ? 'border-magenta'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`${product.name} ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Detail & varian */}
          <div className="flex flex-col p-5 sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-brand">
              {product.brand} · {product.category}
            </p>
            <h2 className="mt-1 text-xl font-bold leading-tight">
              {product.name}
            </h2>
            <p className="mt-1 text-sm font-semibold text-ink/70">
              {selected
                ? formatRupiah(selected.sell_price)
                : `${formatRupiah(product.min_price)}${
                    product.max_price !== product.min_price
                      ? ` - ${formatRupiah(product.max_price)}`
                      : ''
                  }`}
            </p>

            {product.description && (
              <p className="mt-3 text-sm leading-relaxed text-ink/60">
                {product.description}
              </p>
            )}

            <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-ink/40">
              Pilih ukuran / varian
            </h3>
            {variants.length === 0 ? (
              <p className="mt-2 text-sm text-ink/50">
                Varian belum tersedia.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {variants.map((v) => {
                  const disabled = v.stock <= 0;
                  const isSelected = selectedKey === v.key;
                  return (
                    <button
                      key={v.key}
                      disabled={disabled}
                      onClick={() => setSelectedKey(v.key)}
                      title={
                        disabled
                          ? 'Stok habis'
                          : `${v.variant_name} - ${formatRupiah(v.sell_price)}`
                      }
                      className={`relative rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                        disabled
                          ? 'cursor-not-allowed border-black/5 bg-canvas text-ink/30 line-through'
                          : isSelected
                            ? 'border-magenta bg-magenta-soft text-magenta'
                            : 'border-black/10 bg-surface text-ink hover:border-magenta'
                      }`}
                    >
                      {v.variant_name}
                      {!disabled && v.stock <= 2 && (
                        <span className="ml-1.5 text-[10px] font-semibold text-magenta">
                          ({v.stock})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {selected && (
              <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-cyan-soft px-3 py-2 text-xs font-medium text-cyan-brand">
                <Check className="h-3.5 w-3.5" />
                {selected.variant_name} · {formatRupiah(selected.sell_price)} ·
                sisa {selected.stock} pcs
              </p>
            )}

            <div className="mt-auto pt-5">
              {allOutOfStock ? (
                <button
                  onClick={handleRestock}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-ink/15 bg-canvas py-3 text-sm font-semibold text-ink/70 transition hover:bg-canvas/70"
                >
                  <PackageX className="h-4 w-4" />
                  Tanya Restock via WhatsApp
                </button>
              ) : (
                <button
                  onClick={handleOrder}
                  disabled={!selected}
                  className={`flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition ${
                    selected
                      ? 'bg-magenta text-white hover:bg-magenta-dark'
                      : 'cursor-not-allowed bg-ink/10 text-ink/40'
                  }`}
                >
                  <MessageCircle className="h-4 w-4" />
                  {selected
                    ? 'Pesan via WhatsApp'
                    : 'Pilih ukuran terlebih dahulu'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
