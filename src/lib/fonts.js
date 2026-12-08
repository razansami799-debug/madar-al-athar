// Official Al Madinah font loading.
// Sources, in order: (1) a font file uploaded in Font Settings (kept in this
// browser's IndexedDB), (2) VITE_CUSTOM_MADINAH_FONT_URL. If neither exists the
// UI uses Tajawal / Readex Pro and SAYS so — a substitute is never presented as
// the official font.

export const FAMILY = 'MadinahOfficial';
export const ENV_URL = import.meta.env.VITE_CUSTOM_MADINAH_FONT_URL || '';
const DB = 'madar-fonts';
const STORE = 'fonts';
const ACCEPT = ['ttf', 'otf', 'woff', 'woff2'];

function db() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function put(key, val) {
  const d = await db();
  return new Promise((res, rej) => { const t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(val, key); t.oncomplete = res; t.onerror = () => rej(t.error); });
}
async function get(key) {
  const d = await db();
  return new Promise((res, rej) => { const t = d.transaction(STORE, 'readonly'); const q = t.objectStore(STORE).get(key); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
async function del(key) {
  const d = await db();
  return new Promise((res, rej) => { const t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(key); t.oncomplete = res; t.onerror = () => rej(t.error); });
}

let current = null;

async function register(source, meta) {
  const face = new FontFace(FAMILY, source, { display: 'swap' });
  await face.load();
  if (current) document.fonts.delete(current);
  document.fonts.add(face);
  current = face;
  document.documentElement.dataset.madinahFont = 'loaded';
  return { status: 'loaded', ...meta };
}

export async function initFonts() {
  try {
    const stored = await get('custom');
    if (stored?.buffer) return await register(stored.buffer, { origin: 'upload', name: stored.name, size: stored.size });
  } catch { /* ignore and try env */ }
  if (ENV_URL) {
    try {
      return await register(`url(${JSON.stringify(ENV_URL)})`, { origin: 'env', name: ENV_URL.split('/').pop() });
    } catch {
      return { status: 'error', origin: 'env', name: ENV_URL };
    }
  }
  document.documentElement.dataset.madinahFont = 'missing';
  return { status: 'missing' };
}

export async function uploadFont(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!ACCEPT.includes(ext)) throw new Error('صيغة غير مدعومة. الصيغ المقبولة: TTF, OTF, WOFF, WOFF2');
  if (file.size > 15 * 1024 * 1024) throw new Error('حجم الملف أكبر من 15MB');
  const buffer = await file.arrayBuffer();
  const info = await register(buffer, { origin: 'upload', name: file.name, size: file.size });
  await put('custom', { buffer, name: file.name, size: file.size, at: Date.now() });
  return info;
}

export async function removeUploadedFont() {
  await del('custom');
  if (current) { document.fonts.delete(current); current = null; }
  return initFonts();
}

export function setEditorialHeadings(on) {
  document.documentElement.style.setProperty('--heading-font', on ? 'var(--font-editorial)' : 'var(--font-ar)');
}
