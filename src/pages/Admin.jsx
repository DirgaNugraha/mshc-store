/**
 * Admin.jsx — Halaman dashboard admin (/admin).
 *
 * Terlindungi login Supabase Auth (email & password). Setelah masuk,
 * admin dapat: mengedit site_settings, melihat 5 riwayat sync terakhir,
 * toggle is_published per produk, upload foto produk (bucket
 * "product-photos", otomatis photo_source='admin'), dan menjalankan
 * "Sync Sekarang" yang memanggil POST /api/sync-sheets dengan header
 * x-admin-token berisi access token sesi.
 */
import { useEffect, useState } from 'react';
import { LogOut, RefreshCw, Loader2, Store, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminLogin from '@/components/admin/AdminLogin';
import SettingsPanel from '@/components/admin/SettingsPanel';
import SyncHistory from '@/components/admin/SyncHistory';
import ProductTable from '@/components/admin/ProductTable';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  fetchAllProducts,
  fetchSettings,
  fetchSyncLogs,
  triggerSync,
} from '@/lib/data';
import { dummySettings } from '@/data/dummy';

export default function Admin() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured);
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [settings, setSettings] = useState(dummySettings);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState(null);

  const loadAdminData = async () => {
    try {
      const [p, l, s] = await Promise.all([
        fetchAllProducts(),
        fetchSyncLogs(5),
        fetchSettings(),
      ]);
      setProducts(p);
      setLogs(l);
      setSettings((prev) => ({ ...prev, ...s }));
    } catch (err) {
      setSyncMsg({ type: 'error', text: 'Gagal memuat data: ' + err.message });
    }
  };

  // Periksa sesi yang sudah ada saat halaman dibuka.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setUser(data.session?.user || null);
      })
      .finally(() => setCheckingSession(false));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Muat data admin setiap kali user berubah (login/logout).
  useEffect(() => {
    if (user) loadAdminData();
  }, [user]);

  const handleLogout = async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut();
    setUser(null);
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      if (!isSupabaseConfigured) {
        // Mode dummy: simulasikan hasil sync sukses.
        await new Promise((r) => setTimeout(r, 1200));
        setSyncMsg({
          type: 'ok',
          text: 'Mode preview: sync disimulasikan berhasil (23 item).',
        });
      } else {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (!token) throw new Error('Sesi tidak ditemukan, silakan login ulang.');
        const result = await triggerSync(token);
        setSyncMsg({
          type: 'ok',
          text: result.message || `Sinkronisasi berhasil (${result.items_synced ?? 0} item).`,
        });
      }
      await loadAdminData();
    } catch (err) {
      setSyncMsg({ type: 'error', text: err.message });
    } finally {
      setSyncing(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-magenta" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen">
        <HeaderBar />
        <AdminLogin onSuccess={setUser} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <HeaderBar user={user} onLogout={handleLogout} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* Aksi sync + status */}
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-ink p-5 text-white sm:p-6">
          <div className="flex-1">
            <h2 className="text-base font-bold">Sinkronisasi Google Sheets</h2>
            <p className="mt-0.5 text-xs text-white/60">
              Tarik stok & harga terbaru dari spreadsheet ke katalog. Foto yang
              diunggah admin tidak akan tertimpa.
            </p>
          </div>
          <button
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-2 rounded-full bg-magenta px-5 py-2.5 text-sm font-semibold transition hover:bg-magenta-dark disabled:opacity-60"
          >
            {syncing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {syncing ? 'Menyinkronkan...' : 'Sync Sekarang'}
          </button>
        </div>

        {syncMsg && (
          <p
            className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
              syncMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-magenta-soft text-magenta'
            }`}
          >
            {syncMsg.text}
          </p>
        )}

        <ProductTable products={products} onRefresh={loadAdminData} />

        <div className="grid gap-6 lg:grid-cols-2">
          <SettingsPanel
            settings={settings}
            onSaved={loadAdminData}
          />
          <SyncHistory logs={logs} />
        </div>
      </main>
    </div>
  );
}

/** Bar atas ringkas yang dipakai di kondisi login maupun dashboard. */
function HeaderBar({ user, onLogout }) {
  return (
    <header className="border-b border-black/5 bg-surface">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 text-sm font-medium text-ink/50 transition hover:text-cyan-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Katalog</span>
        </Link>
        <span className="flex items-center gap-2">
          <Store className="h-5 w-5" />
          <span className="text-lg font-bold tracking-tight">
            MSHC<span className="text-magenta">.</span>
          </span>
          <span className="text-xs font-medium text-ink/40">Admin</span>
        </span>
        {user && (
          <button
            onClick={onLogout}
            className="ml-auto inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-ink/70 transition hover:border-magenta hover:text-magenta"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        )}
      </div>
    </header>
  );
}
