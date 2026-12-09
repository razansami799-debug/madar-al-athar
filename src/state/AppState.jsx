import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, useCallback } from 'react';
import { initialState, REWARDS, DEMO_COMPANIES } from '../data/demo';
import { estimatePoints } from '../lib/recommend';
import { WASTE_MATERIALS } from '../data/catalog';

const KEY = 'madar-al-athar:v3';
const Ctx = createContext(null);

const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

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

function reducer(state, action) {
  switch (action.type) {
    case 'reset':
      return initialState();
    case 'addRecord': {
      return { ...state, records: [action.record, ...state.records] };
    }
    case 'deleteRecord':
      return { ...state, records: state.records.filter((r) => r.id !== action.id || r.status !== 'available') };
    case 'reserve': {
      const upd = (list) => list.map((r) => (r.id === action.id && r.status === 'available' ? { ...r, status: 'reserved', buyer: action.company, reservedAt: new Date().toISOString() } : r));
      return { ...state, records: upd(state.records), market: upd(state.market) };
    }
    case 'release': {
      const upd = (list) => list.map((r) => (r.id === action.id && r.status === 'reserved' ? { ...r, status: 'available', buyer: undefined } : r));
      return { ...state, records: upd(state.records), market: upd(state.market) };
    }
    case 'markDelivered': {
      return { ...state, records: state.records.map((r) => (r.id === action.id && r.status === 'reserved' ? { ...r, status: 'delivered', deliveredAt: new Date().toISOString() } : r)) };
    }
    case 'verify': {
      const rec = state.records.find((r) => r.id === action.id);
      if (!rec || rec.status !== 'delivered' || rec.pointsCredited) return state;
      const kg = Math.max(0, Math.min(Number(action.kg) || 0, rec.quantity * 1.2));
      const pts = estimatePoints(rec.material, kg, rec.quality);
      const tx = { id: uid('tx'), type: 'credit', amount: pts, ar: `مكافأة توريد موثّق — ${WASTE_MATERIALS[rec.material].ar} ${kg} كجم`, date: new Date().toISOString(), ref: rec.id };
      return {
        ...state,
        records: state.records.map((r) => (r.id === rec.id ? { ...r, status: 'verified', verifiedKg: kg, verifiedAt: new Date().toISOString(), pointsCredited: true, points: pts } : r)),
        wallet: { ...state.wallet, balance: state.wallet.balance + pts, transactions: [tx, ...state.wallet.transactions] },
      };
    }
    case 'redeem': {
      const reward = REWARDS.find((r) => r.id === action.rewardId);
      if (!reward) return state;
      if (state.wallet.balance < reward.cost) return state;
      if (state.wallet.vouchers.some((v) => v.reward === reward.id && v.status === 'active')) return state;
      const voucher = { id: uid('v'), code: action.code, reward: reward.id, ar: reward.ar, cost: reward.cost, status: 'active', createdAt: new Date().toISOString() };
      const tx = { id: uid('tx'), type: 'debit', amount: reward.cost, ar: `استبدال: ${reward.ar}`, date: voucher.createdAt, ref: voucher.code };
      return { ...state, wallet: { balance: state.wallet.balance - reward.cost, vouchers: [voucher, ...state.wallet.vouchers], transactions: [tx, ...state.wallet.transactions] } };
    }
    case 'useVoucher':
      return { ...state, wallet: { ...state.wallet, vouchers: state.wallet.vouchers.map((v) => (v.id === action.id ? { ...v, status: 'used', usedAt: new Date().toISOString() } : v)) } };
    case 'addRequest':
      return { ...state, requests: [{ id: uid('rq'), status: 'pending', createdAt: new Date().toISOString(), ...action.request }, ...state.requests] };
    case 'setRequestStatus':
      return { ...state, requests: state.requests.map((r) => (r.id === action.id ? { ...r, status: action.status } : r)) };
    case 'addInstallation':
      return { ...state, installations: [action.installation, ...state.installations] };
    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    default:
      return state;
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.version === 4) return s;
    }
  } catch {
    /* corrupted storage: start fresh */
  }
  return initialState();
}

export function AppStateProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState([]);
  const [storageError, setStorageError] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [state]);

  // keep tabs in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KEY && e.newValue) window.location.reload();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toast = useCallback((message, tone = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const actions = useMemo(() => ({
    addRecord(data) {
      const record = { id: uid('w'), owner: state.farmer.id, status: 'available', createdAt: new Date().toISOString(), ...data };
      dispatch({ type: 'addRecord', record });
      return record;
    },
    deleteRecord: (id) => dispatch({ type: 'deleteRecord', id }),
    reserve: (id, company) => dispatch({ type: 'reserve', id, company }),
    release: (id) => dispatch({ type: 'release', id }),
    markDelivered: (id) => dispatch({ type: 'markDelivered', id }),
    verify: (id, kg) => dispatch({ type: 'verify', id, kg }),
    redeem(rewardId) {
      if (lock.current) return { ok: false, reason: 'busy' };
      const reward = REWARDS.find((r) => r.id === rewardId);
      if (!reward) return { ok: false, reason: 'unknown' };
      if (state.wallet.balance < reward.cost) return { ok: false, reason: 'balance' };
      if (state.wallet.vouchers.some((v) => v.reward === rewardId && v.status === 'active')) return { ok: false, reason: 'duplicate' };
      lock.current = true;
      const code = newVoucherCode(new Set(state.wallet.vouchers.map((v) => v.code)));
      dispatch({ type: 'redeem', rewardId, code });
      setTimeout(() => { lock.current = false; }, 600);
      return { ok: true, code };
    },
    useVoucher: (id) => dispatch({ type: 'useVoucher', id }),
    addRequest: (request) => dispatch({ type: 'addRequest', request }),
    setRequestStatus: (id, status) => dispatch({ type: 'setRequestStatus', id, status }),
    addInstallation(inst) {
      const installation = { id: uid('ins'), createdAt: new Date().toISOString(), ref: `MDR-ST-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`, ...inst };
      dispatch({ type: 'addInstallation', installation });
      return installation;
    },
    settings: (patch) => dispatch({ type: 'settings', patch }),
    reset: () => dispatch({ type: 'reset' }),
  }), [state]);

  const derived = useMemo(() => {
    const mine = state.records;
    const verified = mine.filter((r) => r.status === 'verified');
    const verifiedKg = verified.reduce((s, r) => s + (r.verifiedKg || 0), 0);
    const registeredKg = mine.reduce((s, r) => s + (Number(r.quantity) || 0), 0);
    const allPackages = [...mine.map((r) => ({ ...r, supplier: state.farmer.farm, supplierId: state.farmer.id })), ...state.market.map((r) => ({ ...r, supplierId: r.owner }))];
    return {
      verified, verifiedKg, registeredKg,
      deliveries: verified.length,
      allPackages,
      companyName: (id) => DEMO_COMPANIES.find((c) => c.id === id)?.name || '—',
    };
  }, [state]);

  const value = useMemo(() => ({ state, actions, derived, toast, toasts, storageError }), [state, actions, derived, toast, toasts, storageError]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}
