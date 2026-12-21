/**
 * Footer.jsx — Informasi toko: nama, alamat fisik di Makassar, jam operasional,
 * dan tombol chat WhatsApp. Nomor WA diambil dari site_settings.
 */
import { MapPin, Clock, MessageCircle } from 'lucide-react';
import { getWaLink } from '@/utils/format';

export default function Footer({ whatsappNumber }) {
  return (
    <footer className="mt-16 border-t border-black/5 bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-xl font-bold tracking-tight">
            MSHC<span className="text-magenta">.</span>{' '}
            <span className="text-sm font-medium text-white/60">
              Multi Brand Store
            </span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/60">
            Katalog sneakers, apparel, dan aksesoris multi brand. Semua produk
            ready stok dari toko fisik kami.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white/40">
            Kunjungi Toko
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-magenta" />
              <span>
                Jl. Yusuf Dg. Ngawing No. 9C,
                <br />
                Makassar, Sulawesi Selatan
              </span>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-magenta" />
              <span>
                Senin - Sabtu: 10.00 - 21.00 WITA
                <br />
                Minggu: 13.00 - 20.00 WITA
              </span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white/40">
            Pesan Langsung
          </h3>
          <p className="mt-4 text-sm text-white/60">
            Semua pemesanan dilayani lewat WhatsApp. Klik tombol pesan pada
            produk, atau chat kami langsung.
          </p>
          {whatsappNumber && (
            <a
              href={getWaLink(whatsappNumber, 'Halo MSHC Multi Brand Store!')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-magenta px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-magenta-dark"
            >
              <MessageCircle className="h-4 w-4" />
              Chat WhatsApp
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} MSHC Multi Brand Store. Makassar.
      </div>
    </footer>
  );
}
