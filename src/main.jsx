import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './index.css';
import App from './App';
import { AppStateProvider } from './state/AppState';

// Fonts: Readex Pro (headings + UI) and Tajawal (fallback), open-source Google
// fonts bundled with the site through Fontsource — no font upload or switching.

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </BrowserRouter>
  </StrictMode>,
);
