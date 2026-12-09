import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './index.css';
import App from './App';
import { AppStateProvider } from './state/AppState';
import { initFonts, setEditorialHeadings } from './lib/fonts';

initFonts().then((info) => { window.__madarFont = info; window.dispatchEvent(new CustomEvent('madar-font', { detail: info })); });
// Headings use the main UI font (official Al Madinah font when supplied, otherwise Tajawal).
setEditorialHeadings(false);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </BrowserRouter>
  </StrictMode>,
);
