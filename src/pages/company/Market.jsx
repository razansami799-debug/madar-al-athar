import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Filter, Send, PackageSearch, MapPin, CalendarDays, RotateCcw } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { PageHeader, Empty, Modal, Notice, DemoBadge } from '../../components/ui';
import { ListingBadge } from '../../components/status';
import { WASTE_MATERIALS, WASTE_TYPES_ORDER, QUALITIES, LOCATIONS, fmtKg } from '../../data/catalog';
import { TRANSPORT, ACTIVE } from '../../lib/supply';
import { fmtDate } from '../../lib/files';

export const PICKUP_SLOTS = { morning: 'صباحًا (7–11)', afternoon: 'عصرًا (3–6)', evening: 'مساءً (7–10)' };
const INIT = { type: 'all', district: 'all', minKg: '', quality: 'all', avail: 'available' };

export function SupplyRequestModal({ listing, onClose }) {
  const { actions, toast } = useApp();
  const [kg, setKg] = useState('');
  const [price, setPrice] = useState('');
  const [transport, setTransport] = useState('company');
  const [note, setNote] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupSlot, setPickupSlot] = useState('morning');
  const [err, setErr] = useState('');
  const minDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  if (!listing) return null;
  const max = listing.remaining;
  const submit = (e) => {
    e.preventDefault();
    const k = Number(kg); const p = Number(price);
    if (!(k > 0)) { setErr('أدخل الكمية المطلوبة.'); return; }
    if (k > max) { setErr(`الكمية المطلوبة تتجاوز المتاح (${fmtKg(max)}).`); return; }
    if (!(p >= 0) || price === '') { setErr('أدخل قيمة العرض الإرشادية بالريال.'); return; }
    if (pickupDate && pickupDate < minDate) { setErr('اختر موعد استلام يبدأ من الغد.'); return; }
    const r = actions.addRequest({ listingId: listing.id, kg: k, price: p, transport, note: note.trim(), pickup: pickupDate ? { date: pickupDate, slot: pickupSlot } : undefined });
    if (!r.ok) { setErr(r.reason === 'exceeds' ? `تغيّرت الكمية المتاحة إلى ${fmtKg(r.remaining)}.` : 'تعذّر إرسال الطلب.'); return; }
    toast(`تم إرسال طلب التوريد ${r.id} — ظهر الآن في بوابة المزارع`);
    onClose(r.id);
  };
  return (
    <Modal open onClose={() => onClose()} title="طلب توريد">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <div className="card-soft p-3 flex gap-3">
          <img src={listing.image} alt="" className="w-16 h-16 rounded-xl object-cover" />
          <div className="text-sm">
            <div className="font-bold">{WASTE_MATERIALS[listing.material]?.ar} — {QUALITIES[listing.quality]?.ar}</div>
            <div className="text-muted text-xs"><code className="ltr">{listing.id}</code> · {listing.place}</div>
            <div className="mt-0.5">المتاح: <b className="num">{fmtKg(max)}</b></div>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="sr-kg">الكمية المطلوبة (كجم)</label>
          <div className="flex gap-2">
            <input id="sr-kg" type="number" inputMode="decimal" min="1" max={max} className="input num" value={kg} onChange={(e) => { setKg(e.target.value); setErr(''); }} />
            <button type="button" className="btn btn-ghost btn-sm whitespace-nowrap" onClick={() => setKg(String(max))}>كامل المتاح</button>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="sr-price">قيمة العرض الإرشادية (ريال، إجمالي)</label>
          <input id="sr-price" type="number" inputMode="decimal" min="0" className="input num" value={price} onChange={(e) => { setPrice(e.target.value); setErr(''); }} />
          {Number(kg) > 0 && price !== '' && <p className="text-xs text-muted mt-1">≈ <span className="num">{(Number(price) / Number(kg)).toFixed(2)}</span> ريال/كجم</p>}
        </div>
        <fieldset>
          <legend className="label">الجمع والنقل</legend>
          <div className="space-y-1.5">
            {Object.entries(TRANSPORT).map(([k, v]) => (
              <label key={k} className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer text-sm ${transport === k ? 'border-olive bg-olive/5' : 'border-line bg-white'}`}>
                <input type="radio" name="transport" value={k} checked={transport === k} onChange={() => setTransport(k)} className="accent-[#3D4A26]" />{v}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label flex items-center gap-1"><CalendarDays size={14} className="text-gold" />جدولة موعد الاستلام <span className="text-muted font-normal text-xs">(اختياري)</span></legend>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <input type="date" aria-label="تاريخ الاستلام" min={minDate} className="input num" value={pickupDate} onChange={(e) => { setPickupDate(e.target.value); setErr(''); }} data-testid="pickup-date" />
            <select aria-label="فترة الاستلام" className="input" value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)}>
              {Object.entries(PICKUP_SLOTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </fieldset>
        <div><label className="label" htmlFor="sr-note">ملاحظات <span className="text-muted font-normal text-xs">(اختياري)</span></label><textarea id="sr-note" rows="2" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="مثال: الغرض من المادة، موعد الجمع المفضل" /></div>
        {err && <p role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl p-2">{err}</p>}
        <button type="submit" className="btn btn-primary w-full" data-testid="submit-request"><Send size={17} />قبول الإدراج وإرسال طلب التوريد</button>
        <p className="text-[11px] text-muted text-center">عرض إرشادي ضمن نسخة تجريبية؛ لا يُنشئ التزامًا ماليًا حقيقيًا.</p>
      </form>
    </Modal>
  );
}

export default function Market() {
  const { derived } = useApp();
  const [f, setF] = useState(INIT);
  const [req, setReq] = useState(null);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const activeByListing = useMemo(() => new Set(derived.companyRequests.filter((r) => ACTIVE.includes(r.status)).map((r) => r.listingId)), [derived.companyRequests]);

  const list = derived.listings
    .filter((l) => (f.avail === 'available' ? l.remaining > 0 : true))
    .filter((l) => f.type === 'all' || l.material === f.type)
    .filter((l) => f.district === 'all' || l.district === f.district)
    .filter((l) => f.quality === 'all' || l.quality === f.quality)
    .filter((l) => !f.minKg || l.remaining >= Number(f.minKg))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة الشركة المصنّعة" title="سوق المواد الخام" subtitle="إدراجات مخلفات النخيل من مزارع المدينة المنورة. اقبل الإدراج بطلب توريد وحدّد موعد الاستلام، ويصل الطلب للمزارع للموافقة." />
      <div className="card p-3 mb-5 grid grid-cols-2 md:grid-cols-6 gap-2 items-end" role="search" aria-label="تصفية المخلفات">
        <div className="col-span-2 md:col-span-1 flex items-center gap-1.5 text-sm font-bold text-olive-deep"><Filter size={16} />التصفية</div>
        <div><label className="text-xs text-muted" htmlFor="f-type">النوع</label><select id="f-type" className="input !min-h-10 !py-2" value={f.type} onChange={set('type')}><option value="all">الكل</option>{WASTE_TYPES_ORDER.map((id) => <option key={id} value={id}>{WASTE_MATERIALS[id].ar}</option>)}</select></div>
        <div><label className="text-xs text-muted" htmlFor="f-loc">الموقع</label><select id="f-loc" className="input !min-h-10 !py-2" value={f.district} onChange={set('district')}><option value="all">كل الأحياء</option>{Object.values(LOCATIONS).filter((l) => l.id !== 'other').map((l) => <option key={l.id} value={l.id}>{l.ar}</option>)}</select></div>
        <div><label className="text-xs text-muted" htmlFor="f-kg">أقل كمية (كجم)</label><input id="f-kg" type="number" min="0" className="input !min-h-10 !py-2 num" value={f.minKg} onChange={set('minKg')} /></div>
        <div><label className="text-xs text-muted" htmlFor="f-q">الجودة</label><select id="f-q" className="input !min-h-10 !py-2" value={f.quality} onChange={set('quality')}><option value="all">الكل</option>{Object.values(QUALITIES).map((q) => <option key={q.id} value={q.id}>{q.ar}</option>)}</select></div>
        <div><label className="text-xs text-muted" htmlFor="f-a">التوفر</label><select id="f-a" className="input !min-h-10 !py-2" value={f.avail} onChange={set('avail')}><option value="available">المتاح فقط</option><option value="all">الكل</option></select></div>
      </div>
      <div className="flex items-center justify-between mb-3 text-sm">
        <span className="text-muted"><span className="num font-bold text-ink">{list.length}</span> إدراج · إجمالي المتاح <span className="num font-bold text-ink">{fmtKg(list.reduce((s, l) => s + l.remaining, 0))}</span></span>
        <button className="btn btn-ghost btn-sm" onClick={() => setF(INIT)}><RotateCcw size={14} />مسح التصفية</button>
      </div>
      {list.length === 0 ? <Empty icon={PackageSearch} title="لا توجد إدراجات مطابقة" text="غيّر عوامل التصفية." /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="market-list">
          {list.map((l) => (
            <article key={l.id} className="card overflow-hidden flex flex-col" data-listing={l.id}>
              <div className="relative aspect-[16/10] bg-sand-soft">
                <img src={l.image} alt={`صورة ${WASTE_MATERIALS[l.material]?.ar} — ${l.id}`} loading="lazy" className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2 bg-white rounded-full shadow-sm"><ListingBadge status={l.status} /></div>
                {(l.demo || l.sample) && <div className="absolute bottom-2 right-2 bg-white rounded-full shadow-sm"><DemoBadge>{l.demo ? 'إدراج تجريبي' : 'صورة عينة'}</DemoBadge></div>}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-olive-deep">{WASTE_MATERIALS[l.material]?.ar}</h3>
                  <code className="ltr text-xs text-muted">{l.id}</code>
                </div>
                <div className="text-2xl font-extrabold text-olive num mt-1">{fmtKg(l.remaining)} <span className="text-xs text-muted font-bold">متاح من {fmtKg(l.quantity)}</span></div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted mt-2">
                  <span>الجودة: <b className="text-ink">{QUALITIES[l.quality]?.ar}</b></span>
                  <span className="flex items-center gap-1"><MapPin size={12} />{l.place}</span>
                  <span className="flex items-center gap-1"><CalendarDays size={12} />{fmtDate(l.createdAt)}</span>
                </div>
                <div className="mt-auto pt-4">
                  {activeByListing.has(l.id)
                    ? <Link to="/company/requests" className="btn btn-ghost btn-sm w-full">لديكم طلب قائم — عرض الطلب</Link>
                    : l.remaining > 0
                      ? <button className="btn btn-primary btn-sm w-full" onClick={() => setReq(l)} data-testid="request-supply"><Send size={15} />طلب توريد</button>
                      : <button className="btn btn-ghost btn-sm w-full" disabled>لا توجد كمية متاحة</button>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <Notice className="mt-6">لا تُعرض بيانات المزارعين الشخصية أو الموقع الدقيق للمزرعة — يظهر الحي فقط. إدراجات «تجريبي» بيانات عرض لمزارع خيالية؛ الإدراجات الأخرى أنشأها المزارع في هذا المتصفح.</Notice>
      {req && <SupplyRequestModal listing={req} onClose={() => setReq(null)} />}
    </div>
  );
}

