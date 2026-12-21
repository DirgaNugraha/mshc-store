/**
 * Catalog.jsx — Halaman publik (/) katalog MSHC Multi Brand Store.
 *
 * Alur data: muat produk terpublikasi + seluruh varian + site_settings,
 * lalu saring berdasarkan pencarian instan, kategori, brand, dan toggle
 * "Hanya yang ready". Klik kartu membuka ProductModal dengan seluruh
 * varian produk tersebut; pemesanan menembak langsung ke WhatsApp.
 */
import { useEffect, useMemo, useState } from 'react';
import { PackageSearch } from 'lucide-react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Header from '@/components/Header';
import FilterBar from '@/components/FilterBar';
import ProductCard from '@/components/ProductCard';
import ProductModal from '@/components/ProductModal';
import Footer from '@/components/Footer';
import {
  fetchPublishedProducts,
  fetchAllVariants,
  fetchSettings,
} from '@/lib/data';
import { dummySettings } from '@/data/dummy';
import { isSupabaseConfigured } from '@/lib/supabase';

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [variants, setVariants] = useState([]);
  const [settings, setSettings] = useState(dummySettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [onlyReady, setOnlyReady] = useState(false);
  const [openProduct, setOpenProduct] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [p, v, s] = await Promise.all([
        fetchPublishedProducts(),
        fetchAllVariants(),
        fetchSettings(),
      ]);
      setProducts(p);
      setVariants(v);
      setSettings((prev) => ({ ...prev, ...s }));
    } catch (err) {
      setError('Gagal memuat katalog: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category).filter(Boolean))].sort(),
    [products]
  );
  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean))].sort(),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !`${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q))
        return false;
      if (category && p.category !== category) return false;
      if (brand && p.brand !== brand) return false;
      if (onlyReady && p.total_stock <= 0) return false;
      return true;
    });
  }, [products, search, category, brand, onlyReady]);

  const variantsOf = (name) =>
    variants.filter((v) => v.product_name === name);

  return (
    <div className="min-h-screen">
      <AnnouncementBar text={settings.announcement_text} />
      <Header search={search} onSearch={setSearch} />
      <FilterBar
        categories={categories}
        brands={brands}
        category={category}
        brand={brand}
        onlyReady={onlyReady}
        onCategoryChange={setCategory}
        onBrandChange={setBrand}
        onOnlyReadyChange={setOnlyReady}
        count={filtered.length}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {!isSupabaseConfigured && (
          <p className="mb-6 rounded-xl bg-cyan-soft px-4 py-2.5 text-center text-xs font-medium text-cyan-brand">
            Mode preview: menampilkan data contoh karena Supabase belum
            terhubung.
          </p>
        )}

        {error && (
          <p className="mb-6 rounded-xl bg-magenta-soft px-4 py-2.5 text-center text-sm font-medium text-magenta">
            {error}
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse overflow-hidden rounded-2xl bg-surface"
              >
                <div className="aspect-square bg-canvas" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-16 rounded bg-canvas" />
                  <div className="h-4 w-full rounded bg-canvas" />
                  <div className="h-4 w-2/3 rounded bg-canvas" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <PackageSearch className="h-12 w-12 text-ink/20" />
            <p className="mt-4 font-semibold">Produk tidak ditemukan</p>
            <p className="mt-1 text-sm text-ink/50">
              Coba ubah kata kunci atau reset filter.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setCategory('');
                setBrand('');
                setOnlyReady(false);
              }}
              className="mt-4 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-magenta"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard
                key={p.name}
                product={p}
                variants={variantsOf(p.name)}
                onOpen={setOpenProduct}
              />
            ))}
          </div>
        )}
      </main>

      <Footer whatsappNumber={settings.whatsapp_number} />

      {openProduct && (
        <ProductModal
          product={openProduct}
          variants={variantsOf(openProduct.name)}
          whatsappNumber={settings.whatsapp_number}
          onClose={() => setOpenProduct(null)}
        />
      )}
    </div>
  );
}
