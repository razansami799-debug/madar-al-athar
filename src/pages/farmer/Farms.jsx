import { useState } from 'react';
import { Link } from 'react-router';
import { Plus, Sprout, MapPin, Trash2, Star, TreePalm, Ruler, Recycle } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { LOCATIONS, FARM_ACTIVITIES, fmtKg } from '../../data/catalog';
import { PageHeader, Modal, Tone, Empty } from '../../components/ui';
import { FARMER_ID } from '../../data/demo';

const MAIN_DISTRICTS = ['oyoun', 'awali', 'quba'];
const BLANK = { name: '', district: 'oyoun', districtText: '', size: '', palms: '', activity: FARM_ACTIVITIES[0], address: '' };

export function districtAr(f) {
  return f?.district === 'other' ? (f.districtText || 'حي آخر') : LOCATIONS[f?.district]?.ar || '—';
}

function AddFarmModal({ open, onClose }) {
  const { actions, toast } = useApp();
  const [f, setF] = useState(BLANK);
  const [errs, setErrs] = useState({});
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 3) er.name = 'اكتب اسم المزرعة (3 أحرف على الأقل).';
    if (f.district === 'other' && f.districtText.trim().length < 2) er.districtText = 'اكتب اسم الحي.';
    if (f.palms && !(Number(f.palms) >= 0)) er.palms = 'رقم غير صالح.';
    setErrs(er);
    if (Object.keys(er).length) return;
    const loc = LOCATIONS[f.district] || LOCATIONS.other;
    actions.addFarm({
      name: f.name.trim(), farmName: f.name.trim(), district: f.district, districtText: f.district === 'other' ? f.districtText.trim() : '',
      city: 'المدينة المنورة', region: 'منطقة المدينة المنورة', address: f.address.trim(), activity: f.activity,
      size: f.size ? String(Number(f.size)) : '', palms: f.palms ? Number(f.palms) : '', lat: loc.lat, lng: loc.lng, coordsApprox: true,
    });
    toast(`تمت إضافة «${f.name.trim()}»`);
    setF(BLANK); setErrs({});
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="إضافة مزرعة جديدة">
      <form onSubmit={submit} className="space-y-3" noValidate data-testid="add-farm-form">
        <div>
          <label className="label" htmlFor="af-name">اسم المزرعة</label>
          <input id="af-name" className="input" value={f.name} onChange={set('name')} placeholder="مثال: مزرعة النخيل — قباء" />
          {errs.name && <p className="text-xs text-red-700 mt-1">{errs.name}</p>}
        </div>
        <fieldset>
          <legend className="label">الحي في المدينة المنورة</legend>
          <div className="grid grid-cols-3 gap-2">
            {MAIN_DISTRICTS.map((id) => (
              <button type="button" key={id} onClick={() => setF((s) => ({ ...s, district: id }))} aria-pressed={f.district === id} data-testid={`af-d-${id}`}
                className={`rounded-xl border px-2 py-2.5 text-sm font-bold ${f.district === id ? 'border-olive bg-olive text-white' : 'border-line bg-white hover:border-gold'}`}>
                {LOCATIONS[id].ar}
              </button>
            ))}
          </div>
          <select className="input mt-2" aria-label="حي آخر" value={MAIN_DISTRICTS.includes(f.district) ? '' : f.district} onChange={(e) => e.target.value && setF((s) => ({ ...s, district: e.target.value }))}>
            <option value="">أحياء أخرى…</option>
            {Object.values(LOCATIONS).filter((l) => !MAIN_DISTRICTS.includes(l.id)).map((l) => <option key={l.id} value={l.id}>{l.ar}</option>)}
          </select>
        </fieldset>
        {f.district === 'other' && (
          <div>
            <label className="label" htmlFor="af-dt">اسم الحي</label>
            <input id="af-dt" className="input" value={f.districtText} onChange={set('districtText')} />
            {errs.districtText && <p className="text-xs text-red-700 mt-1">{errs.districtText}</p>}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label" htmlFor="af-size">المساحة (م²)</label><input id="af-size" type="number" min="0" inputMode="numeric" className="input num" value={f.size} onChange={set('size')} /></div>
          <div><label className="label" htmlFor="af-palms">عدد النخيل</label><input id="af-palms" type="number" min="0" inputMode="numeric" className="input num" value={f.palms} onChange={set('palms')} />{errs.palms && <p className="text-xs text-red-700 mt-1">{errs.palms}</p>}</div>
        </div>
        <div><label className="label" htmlFor="af-act">النشاط</label>
          <select id="af-act" className="input" value={f.activity} onChange={set('activity')}>{FARM_ACTIVITIES.map((a) => <option key={a}>{a}</option>)}</select></div>
        <div><label className="label" htmlFor="af-addr">وصف العنوان (اختياري)</label><input id="af-addr" className="input" value={f.address} onChange={set('address')} /></div>
        <p className="text-xs text-muted">تُستخدم إحداثيات تقريبية لمركز الحي. لا يظهر للجهات إلا اسم الحي.</p>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button type="button" className="btn btn-ghost" onClick={onClose}>إلغاء</button>
          <button type="submit" className="btn btn-primary" data-testid="af-save"><Plus size={17} />حفظ المزرعة</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Farms() {
  const { derived, actions, state, toast } = useApp();
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState(null);
  const farms = derived.farms;
  const mine = (state.listings || []).filter((l) => l.owner === FARMER_ID);
  const statsOf = (f) => {
    const ls = mine.filter((l) => (l.farmId || derived.primaryFarm?.id) === f.id);
    return { count: ls.length, kg: ls.reduce((a, l) => a + Number(l.quantity || 0), 0) };
  };
  const n = farms.length;
  const countLabel = n === 1 ? 'مزرعة واحدة مسجلة' : n === 2 ? 'مزرعتان مسجلتان' : n <= 10 ? `${n} مزارع مسجلة` : `${n} مزرعة مسجلة`;

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة المزارع" title="مزارعي" subtitle="أدر مزارعك في المدينة المنورة واختر المزرعة عند تسجيل المخلفات."
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)} data-testid="add-farm"><Plus size={18} />إضافة مزرعة جديدة</button>} />

      <div className="card p-4 sm:p-5 flex items-center gap-4 mb-5">
        <span className="w-12 h-12 rounded-2xl border border-gold text-gold grid place-items-center"><Sprout size={24} strokeWidth={1.6} /></span>
        <div>
          <div className="text-2xl font-extrabold text-olive num" data-testid="farm-count">{countLabel}</div>
          <div className="text-sm text-muted">{[...new Set(farms.map(districtAr))].join(' · ') || '—'}</div>
        </div>
      </div>

      {n === 0 ? (
        <Empty icon={Sprout} title="لا توجد مزارع بعد" text="أضف مزرعتك الأولى لبدء تسجيل المخلفات." action={<button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={17} />إضافة مزرعة</button>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="farm-list">
          {farms.map((f) => {
            const st = statsOf(f);
            return (
              <article key={f.id} className="card p-4 flex flex-col" data-testid="farm-card">
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-olive/5 border border-line text-olive grid place-items-center shrink-0"><TreePalm size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-olive truncate">{f.name}</h3>
                    <div className="text-xs text-muted flex items-center gap-1 mt-0.5"><MapPin size={12} className="text-gold" />{districtAr(f)} — {f.city || 'المدينة المنورة'}</div>
                  </div>
                  {f.primary && <Tone tone="gold" className="shrink-0"><Star size={12} />الرئيسية</Tone>}
                </div>
                <dl className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="rounded-xl bg-sand-soft p-2"><dt className="text-[11px] text-muted flex items-center justify-center gap-1"><TreePalm size={11} />النخيل</dt><dd className="font-bold num">{f.palms || '—'}</dd></div>
                  <div className="rounded-xl bg-sand-soft p-2"><dt className="text-[11px] text-muted flex items-center justify-center gap-1"><Ruler size={11} />م²</dt><dd className="font-bold num">{f.size ? Number(f.size).toLocaleString('en-US') : '—'}</dd></div>
                  <div className="rounded-xl bg-sand-soft p-2"><dt className="text-[11px] text-muted flex items-center justify-center gap-1"><Recycle size={11} />إدراجات</dt><dd className="font-bold num">{st.count}</dd></div>
                </dl>
                <div className="text-xs text-muted mt-3">{f.activity || '—'}{st.kg ? <> · <span className="num">{fmtKg(st.kg)}</span> مسجّلة</> : null}</div>
                <div className="mt-auto pt-4 flex gap-2">
                  <Link to="/farmer/register" className="btn btn-ghost btn-sm flex-1"><Recycle size={15} />تسجيل مخلفات</Link>
                  {f.primary
                    ? <Link to="/farmer/profile" className="btn btn-ghost btn-sm">تعديل</Link>
                    : <button className="btn btn-ghost btn-sm" disabled={st.count > 0} title={st.count > 0 ? 'لا يمكن حذف مزرعة لها إدراجات' : 'حذف المزرعة'} onClick={() => setDel(f)} aria-label={`حذف ${f.name}`}><Trash2 size={15} /></button>}
                </div>
              </article>
            );
          })}
          <button type="button" onClick={() => setOpen(true)} className="rounded-2xl border-2 border-dashed border-gold/60 text-gold hover:bg-white/60 min-h-[180px] grid place-items-center font-bold">
            <span className="flex flex-col items-center gap-2"><Plus size={28} />إضافة مزرعة جديدة</span>
          </button>
        </div>
      )}

      <AddFarmModal open={open} onClose={() => setOpen(false)} />
      <Modal open={Boolean(del)} onClose={() => setDel(null)} title="حذف المزرعة">
        <p className="text-sm">هل تريد حذف «{del?.name}»؟</p>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <button className="btn btn-ghost" onClick={() => setDel(null)}>إلغاء</button>
          <button className="btn btn-primary" onClick={() => { actions.deleteFarm(del.id); toast('تم حذف المزرعة'); setDel(null); }}>حذف</button>
        </div>
      </Modal>
    </div>
  );
}
