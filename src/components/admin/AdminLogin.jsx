/**
 * AdminLogin.jsx — Form login admin di /admin.
 * Memakai Supabase Auth email & password (signInWithPassword).
 * Menampilkan pesan error ramah bila kredensial salah.
 */
import { useState } from 'react';
import { Lock, Mail, Store } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isSupabaseConfigured) {
      // Mode dummy: izinkan masuk dengan kredensial apa pun agar preview jalan.
      onSuccess({ email: email || 'demo@mshc.store' });
      return;
    }

    setLoading(true);
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);

    if (authError) {
      setError('Email atau password salah. Coba lagi.');
      return;
    }
    onSuccess(data.user);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl bg-surface p-8 shadow-card"
      >
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-white">
            <Store className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-xl font-bold">
            Admin MSHC<span className="text-magenta">.</span>
          </h1>
          <p className="mt-1 text-sm text-ink/50">
            Masuk untuk kelola katalog & pengaturan toko.
          </p>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink/50">
            Email
          </span>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mshc.store"
              className="w-full rounded-xl border border-black/10 bg-canvas py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-cyan-brand focus:bg-surface focus:ring-2 focus:ring-cyan-brand/25"
            />
          </div>
        </label>

        <label className="mt-4 block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink/50">
            Password
          </span>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-black/10 bg-canvas py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-cyan-brand focus:bg-surface focus:ring-2 focus:ring-cyan-brand/25"
            />
          </div>
        </label>

        {error && (
          <p className="mt-4 rounded-xl bg-magenta-soft px-4 py-2.5 text-sm font-medium text-magenta">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-full bg-magenta py-3 text-sm font-semibold text-white transition hover:bg-magenta-dark disabled:opacity-60"
        >
          {loading ? 'Memeriksa...' : 'Masuk'}
        </button>

        {!isSupabaseConfigured && (
          <p className="mt-4 rounded-xl bg-cyan-soft px-4 py-2.5 text-center text-xs text-cyan-brand">
            Mode preview: Supabase belum terhubung, masuk dengan email/password
            apa pun.
          </p>
        )}
      </form>
    </div>
  );
}
