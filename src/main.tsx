/**
 * main.tsx — Titik masuk React: memasang App ke elemen #root
 * di bawah StrictMode, dengan gaya global dari index.css.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
