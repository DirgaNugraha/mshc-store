# MSHC Multi Brand Store — Katalog Produk (Makassar)

Aplikasi web katalog e-commerce tanpa keranjang belanja: semua pemesanan
diarahkan langsung ke WhatsApp dengan pesan otomatis. Stok & harga dikelola
lewat Google Sheets (sinkronisasi otomatis tiap 5 menit), sementara foto,
status tayang, dan pengaturan toko dikendalikan dari dashboard admin.

## Daftar Isi

1. [Fitur](#fitur)
2. [Palet Warna & Desain](#palet-warna--desain)
3. [Struktur Folder](#struktur-folder)
4. [Dokumentasi Kode per File](#dokumentasi-kode-per-file)
5. [Skema Database Supabase](#skema-database-supabase)
6. [Logika Stok & Pesan WhatsApp](#logika-stok--pesan-whatsapp)
7. [Halaman Admin](#halaman-admin)
8. [Sinkronisasi Google Sheets (Vercel + GitHub Actions)](#sinkronisasi-google-sheets)
9. [Environment Variables](#environment-variables)
10. [Menjalankan & Deploy](#menjalankan--deploy)

---

## Fitur

- Katalog publik dengan pencarian instan, filter kategori, filter brand,
  dan toggle "Hanya yang ready".
- Kartu produk dengan badge stok dinamis: **Ready** / **Sisa X pcs** /
  **Stok Habis**.
- Modal detail produk: galeri foto, pilihan varian/size (yang habis tampil
  coret dan tak bisa dipilih), harga per varian.
- Tombol pemesanan membuka WhatsApp dengan pesan yang sudah berisi nama
  produk, varian, dan harga.
- Dashboard admin di `/admin`: kelola foto produk, toggle tayang, edit
  pengumuman & nomor WhatsApp, lihat riwayat sinkronisasi, dan jalankan
  "Sync Sekarang".
- Sinkronisasi otomatis Google Sheets -> Supabase via Vercel Serverless
  Function + GitHub Actions cron `*/5 * * * *`.
- Data dummy fallback bila kredensial Supabase belum diisi, sehingga
  preview tetap interaktif.

## Palet Warna & Desain

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `canvas` | `#F7F8FA` | Background utama |
| `surface` | `#FFFFFF` | Kartu & bilah filter |
| `ink` | `#1A1D24` | Teks utama, tombol sekunder, badge habis |
| `magenta` | `#E11383` | CTA utama, badge "Sisa X pcs", titik logo |
| `cyan.brand` | `#009FE3` | Tag brand/kategori, badge "Ready", fokus input |

Font: **Poppins** (Google Fonts). Semua warna terdaftar di
`tailwind.config.js` agar konsisten di seluruh komponen.

## Struktur Folder

```
src/
├── lib/
│   ├── supabase.js        # Klien Supabase tunggal + flag isSupabaseConfigured
│   └── data.js            # Semua query database (fallback dummy otomatis)
├── utils/
│   └── format.js          # formatRupiah, getWaLink, template pesan, badge stok
├── data/
│   └── dummy.js           # Data contoh bila Supabase belum dikonfigurasi
├── components/
│   ├── AnnouncementBar.jsx
│   ├── Header.jsx
│   ├── FilterBar.jsx
│   ├── ProductCard.jsx
│   ├── ProductModal.jsx
│   ├── Footer.jsx
│   └── admin/
│       ├── AdminLogin.jsx
│       ├── SettingsPanel.jsx
│       ├── SyncHistory.jsx
│       └── ProductTable.jsx
├── pages/
│   ├── Catalog.jsx        # Halaman publik (/)
│   └── Admin.jsx          # Dashboard admin (/admin)
└── App.jsx                # Routing / dan /admin

api/
└── sync-sheets.js         # Vercel Serverless Function sinkronisasi

.github/workflows/
└── sync-sheets.yml        # Cron GitHub Actions tiap 5 menit

vercel.json                # SPA rewrite agar /admin tidak 404
```

## Dokumentasi Kode per File

Setiap file diawali komentar dokumentasi (docstring) yang menjelaskan
tanggung jawab, alur data, dan aturan pentingnya. Ringkasan:

### `src/lib/supabase.js`
Membuat satu klien Supabase dari `VITE_SUPABASE_URL` dan
`VITE_SUPABASE_ANON_KEY`. Mengekspor `isSupabaseConfigured` — seluruh
aplikasi memakai flag ini untuk memutuskan memakai backend asli atau data
dummy.

### `src/utils/format.js`
- `formatRupiah(value)` — format angka ke `Rp1.899.000`.
- `formatPriceRange(min, max)` — rentang harga kartu produk.
- `getWaLink(number, message)` — bangun URL `wa.me` dengan pesan ter-encode.
- `buildOrderMessage({...})` / `buildRestockMessage(name)` — template pesan
  WhatsApp (pemesanan & tanya restock).
- `getStockBadge(stock)` — tentukan label + warna badge sesuai aturan stok.

### `src/lib/data.js`
Lapisan data tunggal: `fetchPublishedProducts`, `fetchAllProducts`,
`fetchAllVariants`, `fetchVariantsByProduct`, `fetchSettings`,
`saveSetting`, `fetchSyncLogs`, `updateProductPublished`,
`uploadProductPhoto` (upload ke bucket `product-photos` + set
`photo_source='admin'`), dan `triggerSync` (POST `/api/sync-sheets` dengan
header `x-admin-token`). Semua fungsi otomatis memakai data dummy bila
Supabase belum dikonfigurasi.

### `src/components/AnnouncementBar.jsx`
Banner promo paling atas, isinya dari `site_settings.announcement_text`.
Bisa ditutup pengunjung; hilang bila teks kosong.

### `src/components/Header.jsx`
Logo "MSHC." (titik magenta) + search bar instan. Ketikan langsung
menyaring katalog melalui state di `Catalog.jsx`. Header bersifat sticky
dengan latar transparan-blur.

### `src/components/FilterBar.jsx`
Dropdown Kategori & Brand (opsi dihitung dari data produk), tombol toggle
"Hanya yang ready", dan penghitung jumlah produk hasil filter. Sticky di
bawah header.

### `src/components/ProductCard.jsx`
Foto square (grayscale + transparan bila habis), badge stok
(`getStockBadge`), tag kategori, brand, nama, rentang harga, dan CTA:
"Pesan Sekarang" atau "Tanya Restock via WhatsApp" bila habis. Klik kartu
membuka modal.

### `src/components/ProductModal.jsx`
Pop-up detail: galeri foto (utama + thumbnail), deskripsi, pilihan
varian/size dari `product_variants` (stok 0 -> coret & disabled, indikator
`sisa X` bila <= 2), ringkasan pilihan, dan tombol WhatsApp. Varian wajib
dipilih sebelum tombol pesan aktif. Tutup dengan tombol X, klik latar,
atau tombol Escape. Jika SEMUA varian habis, tombol berubah menjadi
"Tanya Restock via WhatsApp".

### `src/components/Footer.jsx`
Informasi toko: nama, alamat (Jl. Yusuf Dg. Ngawing No. 9C, Makassar),
jam operasional, dan tombol chat WhatsApp (nomor dari `site_settings`).

### `src/components/admin/AdminLogin.jsx`
Form login Supabase Auth (email & password, `signInWithPassword`). Bila
Supabase belum terhubung, kredensial apa pun diterima untuk keperluan
preview.

### `src/components/admin/SettingsPanel.jsx`
Edit `announcement_text` & `whatsapp_number`, disimpan per key lewat
upsert, lalu data publik dimuat ulang.

### `src/components/admin/SyncHistory.jsx`
5 baris terakhir `sync_logs` dengan jenis pemicu (auto/manual), jumlah
item, status sukses/gagal, pesan, dan waktu relatif.

### `src/components/admin/ProductTable.jsx`
Tabel seluruh produk: toggle `is_published` (langsung mengubah katalog
publik) dan upload foto ke bucket `product-photos`. Setelah upload sukses,
`photo_url` diperbarui dan `photo_source` diset `'admin'` agar tidak
tertimpa sync berikutnya.

### `src/pages/Catalog.jsx`
Orkestrasi halaman publik: memuat produk+varian+pengaturan, menerapkan
pencarian & filter, menampilkan skeleton saat memuat, state kosong dengan
tombol reset filter, dan menghubungkan kartu ke modal.

### `src/pages/Admin.jsx`
Melindungi `/admin` dengan sesi Supabase (`getSession` +
`onAuthStateChange`), memuat data admin, menjalankan "Sync Sekarang"
(access token sesi dikirim sebagai `x-admin-token`), dan menampilkan
hasil sync sukses/gagal.

### `src/App.jsx`
`BrowserRouter` dengan rute `/` (Catalog), `/admin` (Admin), dan fallback
`*` ke katalog. Scroll direset tiap pindah halaman.

### `api/sync-sheets.js`
Serverless Function (Node) yang membaca `'Stok Tersedia'!A2:N` lewat
Google Sheets API v4 + service account, mengelompokkan baris per produk,
menghitung min/max price & total stok, upsert ke `products` +
`product_variants` (tanpa pernah menimpa foto admin), lalu mencatat hasil
ke `sync_logs`. Otentikasi dua mode: `Authorization: Bearer <CRON_SECRET>`
(otomatis) atau `x-admin-token` (dari dashboard admin, diverifikasi ke
Supabase Auth).

### `vercel.json`
SPA rewrite `/(.*) -> /index.html` agar route `/admin` tidak 404.

### `.github/workflows/sync-sheets.yml`
Cron `*/5 * * * *` + `workflow_dispatch` yang memanggil
`POST $SYNC_URL` dengan `Authorization: Bearer $CRON_SECRET`. Butuh
repository secrets `SYNC_URL` dan `CRON_SECRET`.

## Skema Database Supabase

Semua tabel dibuat lewat migrasi dengan RLS aktif:

| Tabel | Fungsi | Kolom kunci |
| --- | --- | --- |
| `products` | Produk gabungan per `name` | `name` (PK) |
| `product_variants` | Varian/size per produk | `key` (PK), `product_name` (FK) |
| `sync_logs` | Riwayat sinkronisasi | `id` (identity) |
| `site_settings` | Pengaturan toko | `key` (`announcement_text`, `whatsapp_number`) |

Kebijakan RLS:
- Publik (anon): baca produk `is_published = true` + variannya, dan baca
  `site_settings` (butuh untuk banner & tombol WhatsApp).
- Admin (authenticated): kelola produk, varian, dan pengaturan; baca
  `sync_logs`.
- Penulisan `sync_logs` hanya lewat `service_role` (function sinkronisasi).

Bucket Storage publik `product-photos` dibuat untuk foto produk; upload,
ubah, dan hapus dibatasi untuk pengguna ter-autentikasi.

## Logika Stok & Pesan WhatsApp

| Kondisi stok | Badge | Warna | CTA |
| --- | --- | --- | --- |
| `stock <= 0` | Stok Habis | `#1A1D24` | Tanya Restock via WhatsApp |
| `0 < stock <= 2` | Sisa X pcs | `#E11383` | Pesan Sekarang |
| `stock > 2` | Ready | `#009FE3` | Pesan Sekarang |

Pesan WhatsApp otomatis berisi sapaan, nama produk, varian, harga, dan
pertanyaan ketersediaan; pesan restock menanyakan kapan produk kembali
tersedia.

## Halaman Admin

1. Buat pengguna di Supabase Studio (Authentication > Add user) dengan
   email & password — inilah akun admin.
2. Buka `/admin`, masuk dengan akun tersebut.
3. Fitur: "Sync Sekarang", tabel kelola produk (toggle tayang, upload
   foto), pengaturan toko, dan 5 riwayat sync terakhir.

## Sinkronisasi Google Sheets

Format sheet `'Stok Tersedia'` (mulai baris 2):

| Kolom | Isi |
| --- | --- |
| A | Key unik varian (mis. `SMB-OG-42`) |
| B | Nama produk |
| C | Kategori |
| D | Nama varian (mis. `Size 42`) |
| E | Brand |
| G | Harga jual |
| N | Stok sisa |

Baris dengan nama produk sama digabung menjadi satu produk dengan banyak
varian. Baris tanpa Key atau Nama dilewati.

Langkah setup:

1. Buat Service Account di Google Cloud, aktifkan Sheets API, unduh
   kredensial JSON, dan bagikan spreadsheet ke email service account
   (role Viewer).
2. Deploy proyek ke Vercel, lalu set Environment Variables (lihat tabel
   di bawah).
3. Di repo GitHub, tambahkan repository secrets `SYNC_URL`
   (`https://<app>.vercel.app/api/sync-sheets`) dan `CRON_SECRET`.
4. Workflow GitHub Actions akan memanggil endpoint tiap 5 menit; tombol
   "Sync Sekarang" di dashboard memakai endpoint yang sama secara manual.

## Environment Variables

**Vite (frontend):**

| Nama | Keterangan |
| --- | --- |
| `VITE_SUPABASE_URL` | URL project Supabase |
| `VITE_SUPABASE_ANON_KEY` | Kunci publik (anon) Supabase |

**Vercel (function `api/sync-sheets.js`):**

| Nama | Keterangan |
| --- | --- |
| `GOOGLE_SHEET_ID` | ID spreadsheet Google Sheets |
| `GOOGLE_CLIENT_EMAIL` | Email service account |
| `GOOGLE_PRIVATE_KEY` | Private key service account |
| `CRON_SECRET` | Rahasia pemanggilan cron |
| `SUPABASE_URL` | URL project Supabase (server-side) |
| `SUPABASE_SERVICE_ROLE_KEY` | Kunci service role (server-side saja) |

## Menjalankan & Deploy

```bash
npm install     # pasang dependensi
npm run dev     # jalankan di http://localhost:5173
npm run build   # build produksi
```

Deploy ke Vercel: hubungkan repo GitHub, framework **Vite** terdeteksi
otomatis, dan folder `api/` menjadi Serverless Functions. Pastikan semua
environment variables terisi sebelum deploy. Route `/admin` aman karena
`vercel.json` sudah menangani SPA rewrite.
