/**
 * FilterBar.jsx — Bilah filter sticky di bawah header: dropdown Kategori,
 * dropdown Brand, toggle "Hanya yang ready", dan penghitung jumlah produk.
 * Menerima daftar kategori/brand yang sudah unik dari halaman Catalog.
 */
import { Filter, Check } from 'lucide-react';

function Select({ label, value, options, onChange }) {
  return (
    <label className="relative">
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-ink/40">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-lg border border-black/10 bg-surface py-2 pl-3 pr-8 text-sm font-medium outline-none transition focus:border-cyan-brand focus:ring-2 focus:ring-cyan-brand/25"
      >
        <option value="">Semua</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 bottom-2.5 text-ink/40">
        ▾
      </span>
    </label>
  );
}

export default function FilterBar({
  categories,
  brands,
  category,
  brand,
  onlyReady,
  onCategoryChange,
  onBrandChange,
  onOnlyReadyChange,
  count,
}) {
  return (
    <div className="sticky top-[65px] z-20 border-b border-black/5 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-end gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 pb-2.5 pr-1 text-ink/50">
          <Filter className="h-4 w-4" />
          <span className="hidden text-xs font-semibold uppercase tracking-wide sm:block">
            Filter
          </span>
        </div>

        <div className="w-36 sm:w-40">
          <Select
            label="Kategori"
            value={category}
            options={categories}
            onChange={onCategoryChange}
          />
        </div>
        <div className="w-36 sm:w-40">
          <Select
            label="Brand"
            value={brand}
            options={brands}
            onChange={onBrandChange}
          />
        </div>

        <button
          onClick={() => onOnlyReadyChange(!onlyReady)}
          className={`mb-0.5 flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
            onlyReady
              ? 'border-cyan-brand bg-cyan-brand text-white'
              : 'border-black/10 bg-surface text-ink/70 hover:border-cyan-brand hover:text-cyan-brand'
          }`}
        >
          <Check className="h-4 w-4" />
          Hanya yang ready
        </button>

        <p className="ml-auto mb-2.5 text-sm text-ink/50">
          <span className="font-semibold text-ink">{count}</span> produk
        </p>
      </div>
    </div>
  );
}
