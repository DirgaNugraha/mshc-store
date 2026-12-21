# Project memory

## Product intent & audience

- MSHC Multi Brand Store (Makassar) — e-commerce **product catalog** web app; intentionally **no cart/checkout**; all ordering goes directly to WhatsApp with pre-filled message (product, variant, price).
- Two audiences: public shoppers (catalog at `/`) and store admin (dashboard at `/admin`).
- Admin dashboard: manage products (toggle publish, upload photos), edit announcement text & WhatsApp number, view sync history, trigger manual sync.
- Inventory auto-synced from Google Sheets (`'Stok Tersedia'!A2:N`) via Vercel serverless function + GitHub Actions cron every 5 min.

## Brand personality & voice

- Clean, conversion-focused retail storefront (adapted from Alaskaki Concept Store layout).
- Indonesian-language UI ("Tanya Restock via WhatsApp", "Sync Sekarang", etc.); user communicates in Indonesian.

## Visual design & UX direction

- Palette: bg `#F7F8FA`, surfaces `#FFFFFF`, text/dark accents `#1A1D24`, primary CTA magenta `#E11383`, secondary cyan `#009FE3`.
- Font: Inter or Poppins (Google Fonts).
- Stock badge rules: "Ready" cyan (stock > 2), "Sisa X pcs" magenta (1–2), "Stok Habis" dark (0 → CTA becomes restock inquiry).
- Components: announcement bar, header with instant search, filter bar (category/brand dropdowns, "Hanya yang ready" toggle, product counter), product cards (square photo, badge, price), detail modal with photo gallery and variant/size selection (sold-out variants disabled/struck).
- Footer shows store name + address (Jl. Yusuf Dg. Ngawing No. 9C, Makassar).
- Structure: modular `src/` — `lib/supabase.js`, `utils/format.js` (formatRupiah, getWaLink), `components/` (incl. `admin/`), `pages/Catalog.jsx` + `pages/Admin.jsx`, routing via react-router-dom (`/`, `/admin`).
- Every code file starts with explanatory comments; README.md documents setup (Sheets, service account, Vercel, admin).

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, react-router-dom, `@supabase/supabase-js`; no extra UI/icon packages beyond lucide-react (per global instructions).
- Supabase tables (pre-existing assumption): `products` (PK `name`), `product_variants` (FK to `products.name`), `sync_logs`, `site_settings` (key/value: announcement_text, whatsapp_number). RLS enabled with policies; storage bucket `product-photos`.
- Products grouped by `name` in catalog; variants shown in modal.
- Admin photo uploads set `photo_source = 'admin'` so Sheets sync never overwrites admin photos.
- Sync endpoint `POST /api/sync-sheets` accepts `Authorization: Bearer $CRON_SECRET` (auto) or `x-admin-token` (manual, Supabase session access token); logs results to `sync_logs`.
- Env vars: `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (client); `GOOGLE_SHEET_ID`, `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `CRON_SECRET` (server, Vercel).
- Dummy fallback data loads when Supabase env is unset, so Bolt preview stays interactive.
- `vercel.json` SPA rewrite so `/admin` doesn't 404; GitHub Actions workflow cron `*/5 * * * *` + `workflow_dispatch`.
- Production build passes; `googleapis` added to dependencies for Vercel.

## Open questions & assumptions

- Admin accounts created manually via Supabase Authentication (email/password); no invite/registration flow yet.
- `products.name` used as PK — assumes unique product names across brands.
- Sheet column mapping (A=Key, B=Name, C=Category, D=Variant, E=Brand, G=Sell Price, N=Stok Sisa) assumed stable.
- `min_price`/`max_price` on products presumably derived from variants during sync.
- Secrets/config (CRON_SECRET, service account creds, WhatsApp number) live in env vars/site_settings — never commit them; treat Supabase keys and any tokens as secure-storage values.
- Sync logs retention, error alerting, and non-Indonesian locale support not yet addressed.