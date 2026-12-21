/**
 * Header.jsx — Kepala halaman publik: logo MSHC. (dengan titik magenta
 * khas brand) dan search bar instan. Setiap ketukan tombol langsung
 * menyaring katalog lewat properti onSearch dari halaman Catalog.
 */
import { Search, Store } from 'lucide-react';

export default function Header({ search, onSearch }) {
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <a href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-white">
            <Store className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-bold tracking-tight">
              MSHC<span className="text-magenta">.</span>
            </span>
            <span className="block text-[11px] font-medium text-ink/50">
              Multi Brand Store
            </span>
          </span>
        </a>

        <div className="relative ml-auto w-full max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Cari sepatu, hoodie, brand..."
            className="w-full rounded-full border border-black/10 bg-canvas py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-cyan-brand focus:bg-surface focus:ring-2 focus:ring-cyan-brand/25"
          />
        </div>
      </div>
    </header>
  );
}
