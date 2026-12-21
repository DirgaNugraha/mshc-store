/**
 * App.jsx — Peta routing aplikasi:
 *   /       -> Catalog (halaman publik)
 *   /admin  -> Admin (dashboard, terlindungi login)
 * Routing memakai react-router-dom dengan BrowserRouter dan fallback
 * scroll ke atas setiap pindah halaman.
 */
import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';
import Catalog from '@/pages/Catalog';
import Admin from '@/pages/Admin';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Catalog />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Catalog />} />
      </Routes>
    </BrowserRouter>
  );
}
