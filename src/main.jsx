import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './index.css';
import App from './App';
import { AppStateProvider } from './state/AppState';
import { initFonts, setEditorialHeadings } from './lib/fonts';

initFonts().then((info) => { window.__madarFont = info; window.dispatchEvent(new CustomEvent('madar-font', { detail: info })); });
try {
  const s = JSON.parse(localStorage.getItem('madar-al-athar:v3') || '{}');
  setEditorialHeadings(s?.settings?.headingEditorial ?? true);
} catch { setEditorialHeadings(true); }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </BrowserRouter>
  </StrictMode>,
);
