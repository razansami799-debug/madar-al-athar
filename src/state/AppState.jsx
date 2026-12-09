import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, useCallback } from 'react';
import { initialState, REWARDS, DEMO_COMPANIES, DEMO_FARMS, FARMER_ID, COMPANY_ID } from '../data/demo';
import { estimatePoints } from '../lib/recommend';
import { WASTE_MATERIALS, LOCATIONS } from '../data/catalog';
import { remainingKg, listingStatus, walletTotals } from '../lib/supply';
import { loadSession, saveSession } from '../lib/auth';

// SINGLE-BROWSER DEMO: all portal data is kept in this browser's localStorage
// and shared by the farmer and company portals (also across tabs of the same
// browser). There is no multi-user backend.
const KEY = 'madar-al-athar:v5';
const Ctx = createContext(null);

const now = () => new Date().toISOString();
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const pad = (n) => String(n).padStart(4, '0');

export function newVoucherCode(existing) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let i = 0; i < 50; i++) {
    const buf = new Uint32Array(8);
    crypto.getRandomValues(buf);
    const s = Array.from(buf, (n) => alphabet[n % alphabet.length]).join('');
    const code = `MDR-${s.slice(0, 4)}-${s.slice(4)}`;
    if (!existing.has(code)) return code;
  }
  throw new Error('voucher_code_collision');
}

const PROJECT_FLOW = ['submitted', 'review', 'manufacturing', 'installed'];

function updReq(state, id, fn) {
  return { ...state, requests: state.requests.map((r) => (r.id === id ? fn(r) : r)) };
}
const hist = (r, status, by, note) => [...(r.history || []), { at: now(), status, by, note: note || '' }];

function reducer(state, a) {
  switch (a.type) {
    case 'reset': return initialState();
    case 'hydrate': return a.state;
    case 'profile':
      return { ...state, [a.role]: { ...state[a.role], profile: { ...a.profile, updatedAt: now() } } };

    case 'addListing': {
      const n = state.seq.listing + 1;
      const listing = { ...a.listing, id: `MDR-W-${pad(n)}`, owner: FARMER_ID, createdAt: now() };
      return { ...state, seq: { ...state.seq, listing: n }, listings: [listing, ...state.listings], _last: listing.id };
    }
    case 'deleteListing': {
      if (state.requests.some((r) => r.listingId === a.id)) return state;
      return { ...state, listings: state.listings.filter((l) => !(l.id === a.id && l.owner === FARMER_ID)) };
    }

    case 'addRequest': {
      const l = state.listings.find((x) => x.id === a.req.listingId);
      if (!l || a.req.kg <= 0 || a.req.kg > remainingKg(l, state.requests)) return state;
      const n = state.seq.request + 1;
      const r = { ...a.req, id: `MDR-R-${pad(n)}`, companyId: COMPANY_ID, status: 'pending', createdAt: now(), history: [{ at: now(), status: 'pending', by: 'company' }] };
      return { ...state, seq: { ...state.seq, request: n }, requests: [r, ...state.requests], _last: r.id };
    }
    case 'companyRevise':
      return updReq(state, a.id, (r) => (r.status === 'revision' ? { ...r, kg: a.kg, price: a.price, transport: a.transport ?? r.transport, status: 'pending', history: hist(r, 'pending', 'company', 'عرض معدّل') } : r));
    case 'companyCancel':
      return updReq(state, a.id, (r) => (['pending', 'revision'].includes(r.status) ? { ...r, status: 'cancelled', history: hist(r, 'cancelled', 'company') } : r));

    case 'accept': {
      const r = state.requests.find((x) => x.id === a.id);
      const l = r && state.listings.find((x) => x.id === r.listingId);
      if (!r || !l || r.status !== 'pending' || r.kg > remainingKg(l, state.requests)) return state;
      const n = state.seq.agreement + 1;
      const s2 = updReq(state, a.id, (x) => ({ ...x, status: 'accepted', agreement: { ref: `MDR-A-${pad(n)}`, at: now() }, history: hist(x, 'accepted', 'farmer') }));
      return { ...s2, seq: { ...state.seq, agreement: n } };
    }
    case 'reject':
      return updReq(state, a.id, (r) => (['pending', 'revision'].includes(r.status) ? { ...r, status: 'rejected', farmerNote: a.note, history: hist(r, 'rejected', 'farmer', a.note) } : r));
    case 'askRevision':
      return updReq(state, a.id, (r) => (r.status === 'pending' ? { ...r, status: 'revision', farmerNote: a.note, history: hist(r, 'revision', 'farmer', a.note) } : r));
    case 'markDelivered':
      return updReq(state, a.id, (r) => (r.status === 'accepted' ? { ...r, status: 'delivered', deliveredAt: now(), history: hist(r, 'delivered', 'farmer') } : r));

    case 'confirmReceipt': {
      const r = state.requests.find((x) => x.id === a.id);
      const l = r && state.listings.find((x) => x.id === r.listingId);
      if (!r || !l || r.status !== 'delivered') return state;
      const kg = Math.max(1, Math.min(Number(a.kg) || 0, r.kg));
      const pts = estimatePoints(l.material, kg, l.quality);
      let s2 = updReq(state, a.id, (x) => ({ ...x, status: 'completed', receivedKg: kg, points: pts, completedAt: now(), history: hist(x, 'completed', 'company', `${kg} كجم`) }));
      if (l.owner === FARMER_ID && pts > 0) {
        const tx = { id: uid('tx'), type: 'credit', amount: pts, ar: `مكافأة توريد مكتمل — ${WASTE_MATERIALS[l.material]?.ar} ${kg} كجم`, date: now(), ref: r.id };
        s2 = { ...s2, wallet: { ...s2.wallet, transactions: [tx, ...s2.wallet.transactions] } };
      }
      return s2;
    }

    case 'redeem': {
      const reward = REWARDS.find((r) => r.id === a.rewardId);
      if (!reward || walletTotals(state.wallet).balance < reward.cost) return state;
      if (state.wallet.vouchers.some((v) => v.reward === reward.id && v.status === 'active')) return state;
      const voucher = { id: uid('v'), code: a.code, reward: reward.id, ar: reward.ar, cost: reward.cost, status: 'active', createdAt: now() };
      const tx = { id: uid('tx'), type: 'debit', amount: reward.cost, ar: `استبدال: ${reward.ar}`, date: voucher.createdAt, ref: voucher.code };
      return { ...state, wallet: { vouchers: [voucher, ...state.wallet.vouchers], transactions: [tx, ...state.wallet.transactions] } };
    }
    case 'useVoucher':
      return { ...state, wallet: { ...state.wallet, vouchers: state.wallet.vouchers.map((v) => (v.id === a.id ? { ...v, status: 'used', usedAt: now() } : v)) } };

    case 'addProject': {
      const n = state.seq.project + 1;
      const p = { ...a.project, id: `MDR-P-${pad(n)}`, companyId: COMPANY_ID, status: 'submitted', createdAt: now(), history: [{ at: now(), status: 'submitted' }] };
      return { ...state, seq: { ...state.seq, project: n }, projects: [p, ...state.projects], _last: p.id };
    }
    case 'advanceProject': {
      const p = state.projects.find((x) => x.id === a.id);
      if (!p) return state;
      const i = PROJECT_FLOW.indexOf(p.status);
      if (i < 0 || i >= PROJECT_FLOW.length - 1) return state;
      const next = PROJECT_FLOW[i + 1];
      let installations = state.installations;
      let installationId = p.installationId;
      if (next === 'installed') {
        const sup = state.requests.filter((r) => (p.supplyIds || []).includes(r.id) && r.status === 'completed');
        const kg = sup.reduce((s, r) => s + (r.receivedKg || 0), 0);
        const mat = sup[0] && state.listings.find((l) => l.id === sup[0].listingId)?.material;
        const inst = {
          id: uid('ins'), ref: `MDR-ST-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
          product: p.product, site: p.site, region: `${p.city || 'المدينة المنورة'}`, material: mat || 'midribs', kg, verified: kg > 0,
          date: now().slice(0, 10), projectId: p.id,
        };
        installations = [inst, ...installations];
        installationId = inst.id;
      }
      return { ...state, installations, projects: state.projects.map((x) => (x.id === p.id ? { ...x, status: next, installationId, history: [...(x.history || []), { at: now(), status: next }] } : x)) };
    }
    default:
      return state;
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.version === 5) return s;
    }
  } catch { /* corrupted storage: start fresh */ }
  return initialState();
}

export function AppStateProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [session, setSessionState] = useState(loadSession);
  const [toasts, setToasts] = useState([]);
  const [storageError, setStorageError] = useState(false);
  const lock = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      const { _last, ...rest } = state; // eslint-disable-line no-unused-vars
      localStorage.setItem(KEY, JSON.stringify(rest));
      setStorageError(false);
    } catch { setStorageError(true); }
  }, [state]);

  // Same-browser tabs: pick up changes made in another tab (e.g. farmer tab + company tab).
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== KEY || !e.newValue) return;
      try { const s = JSON.parse(e.newValue); if (s?.version === 5) dispatch({ type: 'hydrate', state: s }); } catch { /* ignore */ }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toast = useCallback((message, tone = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const setSession = useCallback((s) => { saveSession(s); setSessionState(s); }, []);

  // Actions validate against the latest state and return a result for the UI.
  const actions = useMemo(() => {
    const cur = () => stateRef.current;
    const run = (action) => {
      const next = reducer(cur(), action);
      dispatch({ type: 'hydrate', state: next });
      stateRef.current = next;
      return next;
    };
    return {
      login: (role) => setSession({ role, id: role === 'farmer' ? FARMER_ID : COMPANY_ID, at: now() }),
      logout: () => setSession(null),
      saveProfile: (role, profile) => run({ type: 'profile', role, profile }),
      addListing(listing) {
        const next = run({ type: 'addListing', listing });
        return next.listings.find((l) => l.id === next._last);
      },
      deleteListing(id) {
        if (cur().requests.some((r) => r.listingId === id)) return { ok: false, reason: 'has_requests' };
        run({ type: 'deleteListing', id });
        return { ok: true };
      },
      addRequest(req) {
        const l = cur().listings.find((x) => x.id === req.listingId);
        if (!l) return { ok: false, reason: 'missing' };
        const rem = remainingKg(l, cur().requests);
        if (!(req.kg > 0)) return { ok: false, reason: 'kg' };
        if (req.kg > rem) return { ok: false, reason: 'exceeds', remaining: rem };
        const next = run({ type: 'addRequest', req });
        return { ok: true, id: next._last };
      },
      companyRevise: (id, patch) => run({ type: 'companyRevise', id, ...patch }),
      companyCancel: (id) => run({ type: 'companyCancel', id }),
      accept(id) {
        const r = cur().requests.find((x) => x.id === id);
        const l = r && cur().listings.find((x) => x.id === r.listingId);
        if (!r || !l) return { ok: false, reason: 'missing' };
        const rem = remainingKg(l, cur().requests);
        if (r.kg > rem) return { ok: false, reason: 'exceeds', remaining: rem };
        const next = run({ type: 'accept', id });
        return { ok: true, remaining: remainingKg(l, next.requests) };
      },
      reject: (id, note) => run({ type: 'reject', id, note }),
      askRevision: (id, note) => run({ type: 'askRevision', id, note }),
      markDelivered: (id) => run({ type: 'markDelivered', id }),
      confirmReceipt(id, kg) {
        const next = run({ type: 'confirmReceipt', id, kg });
        return next.requests.find((r) => r.id === id);
      },
      redeem(rewardId) {
        if (lock.current) return { ok: false, reason: 'busy' };
        const s = cur();
        const reward = REWARDS.find((r) => r.id === rewardId);
        if (!reward) return { ok: false, reason: 'unknown' };
        if (walletTotals(s.wallet).balance < reward.cost) return { ok: false, reason: 'balance' };
        if (s.wallet.vouchers.some((v) => v.reward === rewardId && v.status === 'active')) return { ok: false, reason: 'duplicate' };
        lock.current = true;
        const code = newVoucherCode(new Set(s.wallet.vouchers.map((v) => v.code)));
        run({ type: 'redeem', rewardId, code });
        setTimeout(() => { lock.current = false; }, 600);
        return { ok: true, code };
      },
      useVoucher: (id) => run({ type: 'useVoucher', id }),
      addProject(project) {
        const next = run({ type: 'addProject', project });
        return next._last;
      },
      advanceProject: (id) => run({ type: 'advanceProject', id }),
      reset: () => run({ type: 'reset' }),
    };
  }, [setSession]);

  const derived = useMemo(() => {
    const fp = state.farmer.profile;
    const cp = state.company.profile;
    const companyName = (id) => (id === COMPANY_ID ? (cp?.orgName || 'منشأتكم') : DEMO_COMPANIES.find((c) => c.id === id)?.name || '—');
    const farmName = (owner) => (owner === FARMER_ID ? (fp?.farmName || 'مزرعتكم') : DEMO_FARMS[owner]?.name || '—');
    const districtLabel = (l) => (l.district === 'other' && l.districtText ? l.districtText : LOCATIONS[l.district]?.ar || '—');
    const enrich = (l) => ({
      ...l,
      remaining: remainingKg(l, state.requests),
      status: listingStatus(l, state.requests),
      farm: farmName(l.owner),
      place: districtLabel(l),
      mine: l.owner === FARMER_ID,
    });
    const listings = state.listings.map(enrich);
    const byId = Object.fromEntries(listings.map((l) => [l.id, l]));
    const requests = state.requests.map((r) => ({ ...r, listing: byId[r.listingId], company: companyName(r.companyId) }));
    const myListings = listings.filter((l) => l.mine);
    const farmerRequests = requests.filter((r) => r.listing?.mine);
    const companyRequests = requests.filter((r) => r.companyId === COMPANY_ID);
    const completedFarmer = farmerRequests.filter((r) => r.status === 'completed');
    return {
      listings, myListings, requests, farmerRequests, companyRequests, completedFarmer,
      verifiedKg: completedFarmer.reduce((s, r) => s + (r.receivedKg || 0), 0),
      wallet: walletTotals(state.wallet),
      companyName, farmName, districtLabel,
      farmerProfile: fp, companyProfile: cp,
    };
  }, [state]);

  const value = useMemo(() => ({ state, session, actions, derived, toast, toasts, storageError }), [state, session, actions, derived, toast, toasts, storageError]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}

export { PROJECT_FLOW };
