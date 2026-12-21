/**
 * SyncHistory.jsx — Menampilkan 5 riwayat sinkronisasi terakhir dari tabel
 * sync_logs: jenis pemicu (auto/manual), jumlah item, status, pesan, dan
 * waktu relatif (mis. "5 mnt lalu").
 */
import { RefreshCw, CheckCircle2, XCircle, History } from 'lucide-react';

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'baru saja';
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}

export default function SyncHistory({ logs }) {
  return (
    <div className="rounded-2xl bg-surface p-5 shadow-card sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold">
        <History className="h-4 w-4 text-cyan-brand" />
        Riwayat Sinkronisasi
      </h2>

      {logs.length === 0 ? (
        <p className="mt-4 text-sm text-ink/50">
          Belum ada riwayat sinkronisasi.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {logs.map((log) => (
            <li
              key={log.id}
              className="flex items-start gap-3 rounded-xl bg-canvas px-4 py-3"
            >
              {log.status === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-magenta" />
              )}
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      log.trigger_type === 'auto'
                        ? 'bg-cyan-soft text-cyan-brand'
                        : 'bg-magenta-soft text-magenta'
                    }`}
                  >
                    {log.trigger_type}
                  </span>
                  <span>{log.items_synced} item</span>
                  <span className="text-xs font-normal text-ink/40">
                    {timeAgo(log.created_at)}
                  </span>
                </p>
                {log.message && (
                  <p className="mt-0.5 truncate text-xs text-ink/50">
                    {log.message}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
