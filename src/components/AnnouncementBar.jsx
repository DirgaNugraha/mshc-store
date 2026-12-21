/**
 * AnnouncementBar.jsx — Banner promo tipis di bagian paling atas halaman.
 * Teksnya diambil dari site_settings (key: announcement_text).
 * disembunyikan bila teks kosong, dan bisa ditutup oleh pengunjung.
 */
import { useState } from 'react';
import { Megaphone, X } from 'lucide-react';

export default function AnnouncementBar({ text }) {
  const [closed, setClosed] = useState(false);
  if (closed || !text) return null;

  return (
    <div className="bg-ink text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 sm:justify-between">
        <p className="flex items-center gap-2 text-center text-xs font-medium sm:text-sm">
          <Megaphone className="h-3.5 w-3.5 shrink-0 text-cyan-brand" />
          <span>{text}</span>
        </p>
        <button
          onClick={() => setClosed(true)}
          aria-label="Tutup pengumuman"
          className="rounded p-0.5 text-white/60 transition hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
