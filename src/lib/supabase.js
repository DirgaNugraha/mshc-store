/**
 * supabase.js — Klien Supabase tunggal (singleton) untuk seluruh aplikasi.
 *
 * Membaca konfigurasi dari environment variable Vite:
 *   - VITE_SUPABASE_URL      : URL project Supabase
 *   - VITE_SUPABASE_ANON_KEY : kunci publik (anon) untuk akses sisi browser
 *
 * Jika keduanya belum diisi, `isSupabaseConfigured` bernilai false dan
 * aplikasi memakai data dummy dari src/data/dummy.js agar preview tetap
 * interaktif tanpa backend.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
