// DEMO AUTHENTICATION ONLY.
// -----------------------------------------------------------------------------
// Nothing in this file contacts Nafath, Absher, the Ministry of Commerce or any
// government system. The "verify" functions compare the input with fixed,
// fictional demo credentials and then simulate a short verification step.
//
// Ready for a future authorized integration: replace `demoProvider` with a
// provider whose functions call YOUR OWN backend (e.g. POST /api/auth/farmer),
// where an officially authorized identity / CR integration runs server-side
// with secrets kept in environment variables. The UI only depends on the
// { ok, reason, simulated } shape returned here.
import { DEMO_CREDENTIALS } from '../data/demo';

const digits = (s) => String(s || '').replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function normalizeDigits(s) { return digits(s); }

export function validateNationalId(v) {
  const s = digits(v);
  if (s.length !== 10) return 'رقم الهوية يتكون من 10 أرقام.';
  if (!/^[12]/.test(s)) return 'رقم الهوية يبدأ بـ 1 أو 2.';
  return '';
}
export function validateMobile(v) {
  const s = digits(v);
  if (!/^05\d{8}$/.test(s)) return 'رقم الجوال يجب أن يكون بصيغة 05XXXXXXXX.';
  return '';
}
export function validateCR(v) {
  const s = digits(v);
  if (s.length !== 10) return 'رقم السجل التجاري يتكون من 10 أرقام.';
  return '';
}

const demoProvider = {
  async verifyFarmer({ nationalId, mobile }) {
    await wait(700);
    const c = DEMO_CREDENTIALS.farmer;
    if (digits(nationalId) !== c.nationalId || digits(mobile) !== c.mobile) return { ok: false, reason: 'mismatch', simulated: true };
    return { ok: true, simulated: true, code: String(10 + Math.floor(Math.random() * 89)) };
  },
  async verifyCompany({ cr, mobile }) {
    await wait(700);
    const c = DEMO_CREDENTIALS.company;
    if (digits(cr) !== c.cr || digits(mobile) !== c.mobile) return { ok: false, reason: 'mismatch', simulated: true };
    return { ok: true, simulated: true, crStatus: 'نشط (بيانات تجريبية)' };
  },
  async verifyClient({ cr, mobile }) {
    await wait(700);
    const c = DEMO_CREDENTIALS.client;
    if (digits(cr) !== c.cr || digits(mobile) !== c.mobile) return { ok: false, reason: 'mismatch', simulated: true };
    return { ok: true, simulated: true, crStatus: 'نشط (بيانات تجريبية)' };
  },
};

export const authProvider = demoProvider;

// The session lives in sessionStorage (per browser tab), so one tab can be in
// the farmer portal and another in the company portal while both share the
// same demo data in localStorage.
const SKEY = 'madar-al-athar:session';
export function loadSession() {
  try { return JSON.parse(sessionStorage.getItem(SKEY) || 'null'); } catch { return null; }
}
export function saveSession(s) {
  try { if (s) sessionStorage.setItem(SKEY, JSON.stringify(s)); else sessionStorage.removeItem(SKEY); } catch { /* private mode */ }
}
