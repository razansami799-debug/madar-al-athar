import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowRight, Ruler, Clock, Factory, MessagesSquare, ShoppingBag, Minus, Plus, MapPin, ScanLine, Leaf, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { productById, formatDims, unitPrice, fmtSAR, leadTime, LOCATIONS, PALM_PARTS, fmtKg } from '../../data/catalog';
import { CLIENT_ID } from '../../data/demo';
import { Empty, Notice } from '../../components/ui';
import ModelStage from '../../components/ModelStage';
import { ChatDrawer } from '../../components/Chat';

const MAIN = ['oyoun', 'awali', 'quba'];

export default function ProductView() {
  const { id } = useParams();
  const nav = useNavigate();
  const { derived, actions, toast } = useApp();
  const p = productById(id);
  const vp = derived.clientProfile;
  const [units, setUnits] = useState(p?.category === 'furniture' ? 4 : 1);
  const [district, setDistrict] = useState(vp?.district || 'quba');
  const [site, setSite] = useState('');
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');
  const [chat, setChat] = useState(false);
  if (!p) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty title="المنتج غير موجود" action={<Link to="/client/catalog" className="btn btn-primary">الكتالوج</Link>} /></div>;

  const price = unitPrice(p);
  const max = p.category === 'furniture' ? 200 : 20;
  const setU = (v) => setUnits(Math.max(1, Math.min(max, Number(v) || 1)));
  const thread = derived.clientThreads.find((t) => t.product === p.code && !t.projectId);
  const raw = Object.entries(p.raw || {}).filter(([, v]) => v > 0);

  const submit = (e) => {
    e.preventDefault();
    if (site.trim().length < 3) { setErr('اكتب موقع التركيب داخل المنشأة (مثال: الفناء الخارجي).'); document.getElementById('o-site')?.focus(); return; }
    const pid = actions.addProject({
      product: p.code, units, clientId: CLIENT_ID, site: site.trim(), district, city: 'المدينة المنورة', notes: notes.trim(), unitPrice: price,
    });
    toast(`تم إرسال الطلب ${pid} — وصل الآن إلى بوابة الشركة المصنّعة`);
    nav('/client/orders');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <Link to="/client/catalog" className="inline-flex items-center gap-1.5 text-sm font-bold text-olive mb-3 min-h-11"><ArrowRight size={16} />الكتالوج</Link>
      <div className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-6 items-start">
        <div>
          {p.available3D
            ? <ModelStage product={p} height={480} showMaterials={false} />
            : (p.image && <img src={p.image} alt={p.name} className="w-full rounded-3xl border border-gold" />)}
          <div className="grid grid-cols-4 gap-2 mt-3">
            {['hero', 'dining', 'closeup', 'context'].map((k) => p.images[k] && (
              <a key={k} href={p.images[k]} target="_blank" rel="noreferrer" className="block aspect-[4/3] rounded-xl overflow-hidden border border-line hover:border-gold"><img src={p.images[k]} alt="" loading="lazy" className="w-full h-full object-cover" /></a>
            ))}
          </div>
          <section className="card p-4 mt-4">
            <h2 className="font-bold text-olive mb-1 flex items-center gap-2"><Leaf size={16} className="text-gold" />عن المنتج</h2>
            <p className="text-sm leading-7">{p.description}</p>
            {raw.length > 0 && <div className="text-xs text-muted mt-2">مخلفات النخيل في الوحدة: {raw.map(([k, v]) => <span key={k} className="chip bg-sand-soft border border-line me-1">{PALM_PARTS[k]?.ar} <b className="num">{fmtKg(v)}</b></span>)}</div>}
          </section>
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="card p-5">
            <div className="text-xs text-gold font-bold">{p.categoryAr} · <span className="ltr">{p.code}</span></div>
            <h1 className="text-2xl font-extrabold text-olive mt-0.5" data-testid="product-title">{p.name}</h1>
            <p className="text-sm text-muted mt-1">{p.tagline}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm mt-4">
              <dt className="text-muted flex items-center gap-1"><Ruler size={14} />الأبعاد</dt><dd className="font-bold num">{formatDims(p.dims)}</dd>
              <dt className="text-muted flex items-center gap-1"><Factory size={14} />المصنع</dt><dd className="font-bold">{derived.manufacturerName}</dd>
              <dt className="text-muted flex items-center gap-1"><Clock size={14} />مدة التنفيذ</dt><dd className="font-bold">{leadTime(p)}</dd>
              <dt className="text-muted">السعر التقديري</dt><dd className="font-extrabold text-olive num">{fmtSAR(price)} <span className="text-xs text-muted font-normal">/ وحدة</span></dd>
            </dl>

            <form onSubmit={submit} className="mt-5 pt-5 border-t border-line space-y-4" noValidate data-testid="order-form">
              <h2 className="font-bold text-olive">تخصيص الطلب</h2>
              <div>
                <label className="label" htmlFor="o-units">الكمية</label>
                <div className="flex items-center gap-2">
                  <button type="button" className="btn btn-ghost !px-3" onClick={() => setU(units - 1)} aria-label="إنقاص"><Minus size={16} /></button>
                  <input id="o-units" type="number" min="1" max={max} inputMode="numeric" className="input num text-center text-lg font-bold w-24" value={units} onChange={(e) => setU(e.target.value)} data-testid="order-units" />
                  <button type="button" className="btn btn-ghost !px-3" onClick={() => setU(units + 1)} aria-label="زيادة"><Plus size={16} /></button>
                  <span className="text-sm text-muted">وحدة</span>
                </div>
              </div>
              <fieldset>
                <legend className="label flex items-center gap-1"><MapPin size={14} className="text-gold" />موقع المنشأة في المدينة المنورة</legend>
                <div className="grid grid-cols-3 gap-2">
                  {MAIN.map((d) => (
                    <button key={d} type="button" aria-pressed={district === d} onClick={() => setDistrict(d)} data-testid={`o-d-${d}`}
                      className={`rounded-xl border px-2 py-2.5 text-sm font-bold ${district === d ? 'border-olive bg-olive text-white' : 'border-line bg-white hover:border-gold'}`}>{LOCATIONS[d].ar}</button>
                  ))}
                </div>
                <select aria-label="حي آخر" className="input mt-2" value={MAIN.includes(district) ? '' : district} onChange={(e) => e.target.value && setDistrict(e.target.value)}>
                  <option value="">أحياء أخرى…</option>
                  {Object.values(LOCATIONS).filter((l) => !MAIN.includes(l.id)).map((l) => <option key={l.id} value={l.id}>{l.ar}</option>)}
                </select>
              </fieldset>
              <div>
                <label className="label" htmlFor="o-site">موقع التركيب داخل المنشأة</label>
                <input id="o-site" className="input" value={site} onChange={(e) => { setSite(e.target.value); setErr(''); }} placeholder="مثال: الفناء الخارجي / جلسة المدخل" data-testid="order-site" />
              </div>
              <div>
                <label className="label" htmlFor="o-notes">ملاحظات أو تعديلات مطلوبة <span className="text-muted font-normal text-xs">(اختياري)</span></label>
                <textarea id="o-notes" rows="2" className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="مثال: لون الوسائد، إضافة شعار المنشأة" />
              </div>
              {err && <p role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl p-2">{err}</p>}
              <div className="rounded-2xl bg-sand-soft border border-line p-3 flex items-center justify-between">
                <span className="text-sm text-muted">الإجمالي التقديري</span>
                <span className="text-xl font-extrabold text-olive num" data-testid="order-total">{fmtSAR(price * units)}</span>
              </div>
              <button type="submit" className="btn btn-primary w-full" data-testid="order-submit"><CheckCircle2 size={18} />إرسال الطلب إلى المصنع</button>
              <button type="button" className="btn btn-ghost w-full" onClick={() => setChat(true)} data-testid="contact-factory">
                <MessagesSquare size={17} />تواصل مع المصنع / طلب تعديل خاص{thread?.unread.client ? <span className="num bg-gold text-white rounded-full px-1.5 text-[11px]">{thread.unread.client}</span> : null}
              </button>
              {p.available3D && <Link to={`/ar/${p.id}`} className="btn btn-gold w-full"><ScanLine size={17} />اعرض المنتج في موقعي (AR)</Link>}
            </form>
          </div>
          <Notice className="mt-3">السعر تقديري من جدول الكميات والتكلفة (غير شامل الضريبة والنقل). لا يوجد دفع إلكتروني؛ يُرسل الطلب للمصنع للمراجعة.</Notice>
        </div>
      </div>
      <ChatDrawer open={chat} onClose={() => setChat(false)} title="تواصل مع المصنع / طلب تعديل خاص" as="client"
        threadId={thread?.id} threadKeyObj={{ clientId: CLIENT_ID, product: p.code }} subject={`استفسار عن ${p.name}`} />
    </div>
  );
}
