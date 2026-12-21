/**
 * SettingsPanel.jsx — Panel edit site_settings: teks banner pengumuman
 * (announcement_text) dan nomor WhatsApp tujuan (whatsapp_number).
 * Menyimpan per key lewat upsert, lalu memanggil onSaved agar
 * halaman publik ikut memuat nilai terbaru.
 */
import { useEffect, useState } from 'react';
import { Save, Megaphone, Phone } from 'lucide-react';
import { saveSetting } from '@/lib/data';

export default function SettingsPanel({ settings, onSaved }) {
  const [announcement, setAnnouncement] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setAnnouncement(settings?.announcement_text || '');
    setWhatsapp(settings?.whatsapp_number || '');
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await saveSetting('announcement_text', announcement);
      await saveSetting('whatsapp_number', whatsapp);
      setSaved(true);
      onSaved?.();
    } catch (err) {
      alert('Gagal menyimpan: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl bg-surface p-5 shadow-card sm:p-6"
    >
      <h2 className="text-base font-bold">Pengaturan Toko</h2>
      <p className="mt-0.5 text-xs text-ink/50">
        Perubahan langsung tampil di halaman katalog publik.
      </p>

      <label className="mt-5 block">
        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/50">
          <Megaphone className="h-3.5 w-3.5" />
          Teks Pengumuman
        </span>
        <textarea
          rows={2}
          value={announcement}
          onChange={(e) => setAnnouncement(e.target.value)}
          placeholder="Contoh: Promo akhir bulan, diskon 20%!"
          className="w-full resize-none rounded-xl border border-black/10 bg-canvas px-4 py-2.5 text-sm outline-none transition focus:border-cyan-brand focus:bg-surface focus:ring-2 focus:ring-cyan-brand/25"
        />
      </label>

      <label className="mt-4 block">
        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/50">
          <Phone className="h-3.5 w-3.5" />
          Nomor WhatsApp (format 62xxx)
        </span>
        <input
          type="tel"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="6281234567890"
          className="w-full rounded-xl border border-black/10 bg-canvas px-4 py-2.5 text-sm outline-none transition focus:border-cyan-brand focus:bg-surface focus:ring-2 focus:ring-cyan-brand/25"
        />
      </label>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-magenta disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Menyimpan...' : 'Simpan'}
        </button>
        {saved && (
          <span className="text-sm font-medium text-emerald-600">
            Tersimpan.
          </span>
        )}
      </div>
    </form>
  );
}
