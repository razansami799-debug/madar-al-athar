import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Building2, Package, Scale, Handshake, MapPin, Download, CheckCircle2, XCircle, QrCode, Boxes, Filter, Factory } from 'lucide-react';
import { useApp } from '../state/AppState';
import { DEMO_COMPANIES, DEMO_SUPPLIERS } from '../data/demo';
import { WASTE_MATERIALS, QUALITIES, LOCATIONS, PRODUCTS, productById, fmtKg } from '../data/catalog';
import { PageHeader, Stat, Section, Tone, Pill, Modal, Notice, Empty, DemoBadge } from '../components/ui';
import { STATUS } from './Farmer';
import { downloadCSV, fmtDate } from '../lib/files';
import { storyUrl } from '../lib/story';
import QR from '../components/QR';

const REQ_STATUS = { pending: { ar: 'قيد المراجعة', tone: 'gold' }, accepted: { ar: 'مقبول', tone: 'olive' }, declined: { ar: 'مرفوض', tone: 'red' } };

export default function Companies() {
  const { state, actions, derived, toast } = useApp();
  const [me, setMe] = useState('c1');
  const [f, setF] = useState({ material: 'all', location: 'all', status: 'available' });
  const [verifyRec, setVerifyRec] = useState(null);
  const [kg, setKg] = useState('');
  const [instOpen, setInstOpen] = useState(false);
  const [inst, setInst] = useState({ product: 'P01', site: '', region: 'oyoun', source: '' });
  const [created, setCreated] = useState(null);

  const pk = derived.allPackages;
  const list = useMemo(() => pk.filter((r) => (f.material === 'all' || r.material === f.material)
    && (f.location === 'all' || r.location === f.location)
    && (f.status === 'all' || r.status === f.status)), [pk, f]);
  const avail = pk.filter((r) => r.status === 'available');
  const toVerify = state.records.filter((r) => r.status === 'delivered');
  const verifiedSources = state.records.filter((r) => r.status === 'verified');
  const myName = DEMO_COMPANIES.find((c) => c.id === me)?.name;

  const supplierLabel = (r) => (r.supplierId === state.farmer.id ? state.farmer.farm : (DEMO_SUPPLIERS.find((x) => x.id === r.supplierId)?.name || `مزرعة تجريبية (${LOCATIONS[r.location]?.ar})`));

  const exportCSV = () => downloadCSV(list, [
    { label: 'id', key: 'id' }, { label: 'material', get: (r) => WASTE_MATERIALS[r.material]?.en }, { label: 'quality', key: 'quality' },
    { label: 'quantity_kg', key: 'quantity' }, { label: 'location', get: (r) => LOCATIONS[r.location]?.en }, { label: 'status', key: 'status' },
    { label: 'reserved_by', get: (r) => (r.buyer ? derived.companyName(r.buyer) : '') }, { label: 'demo', get: () => 'yes' },
  ], 'madar-waste-packages.csv');

  const doVerify = (e) => {
    e.preventDefault();
    const n = Number(kg);
    if (!n || n <= 0) { toast('أدخل الوزن المستلم بالكيلوجرام', 'error'); return; }
    if (n > verifyRec.quantity * 1.2) { toast('الوزن يتجاوز الكمية المسجلة بأكثر من 20٪ — راجع الوزن', 'error'); return; }
    actions.verify(verifyRec.id, n);
    toast(`تم توثيق الاستلام (${n} كجم) وإضافة النقاط لمحفظة المزارع`);
    setVerifyRec(null); setKg('');
  };

  const doInstall = (e) => {
    e.preventDefault();
    if (!inst.site.trim()) { toast('أدخل اسم موقع التركيب', 'error'); return; }
    const src = verifiedSources.find((r) => r.id === inst.source);
    const i = actions.addInstallation({
      product: inst.product, site: inst.site.trim(), region: `${LOCATIONS[inst.region].ar}، المدينة المنورة`,
      material: src?.material || productTopMaterial(inst.product), kg: src?.verifiedKg || 0, verified: Boolean(src),
      date: new Date().toISOString().slice(0, 10), farm: src ? state.farmer.farm : undefined, company: me, source: src?.id,
    });
    setInstOpen(false); setInst({ product: 'P01', site: '', region: 'oyoun', source: '' });
    setCreated(i);
    toast('تم تأكيد التركيب وإنشاء صفحة القصة ورمز QR');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة المصنّعين والجهات السياحية" title="لوحة الجهة"
        subtitle="تصفّح دفعات المخلفات المتاحة، احجزها، وثّق الاستلام بالوزن، واطلب المنتجات، ثم أكّد التركيب لإنشاء قصة سياحية برمز QR."
        actions={<Link to="/products" className="btn btn-primary"><Boxes size={17} />كتالوج المنتجات</Link>}>
        <div className="mt-4 card p-3 flex flex-wrap items-center gap-2">
          <Building2 size={17} className="text-gold" /><span className="text-sm font-bold">تعمل الآن باسم:</span>
          <select className="input !w-auto !py-1.5" value={me} onChange={(e) => setMe(e.target.value)} aria-label="الجهة">
            {DEMO_COMPANIES.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.type}</option>)}
          </select>
          <DemoBadge>جهات خيالية للعرض فقط</DemoBadge>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <Stat icon={Package} label="دفعات متاحة" value={avail.length.toLocaleString('ar-SA-u-nu-latn')} sub={fmtKg(avail.reduce((s, r) => s + r.quantity, 0))} accent />
        <Stat icon={Scale} label="بانتظار توثيق الوزن" value={toVerify.length.toLocaleString('ar-SA-u-nu-latn')} />
        <Stat icon={Handshake} label="طلبات التعاون" value={state.requests.length.toLocaleString('ar-SA-u-nu-latn')} sub={`${state.requests.filter((r) => r.status === 'pending').length} قيد المراجعة`} />
        <Stat icon={QrCode} label="تركيبات بقصص QR" value={state.installations.length.toLocaleString('ar-SA-u-nu-latn')} />
      </div>

      <Section title="جاهزية التصنيع: من مخلفات المزارع إلى المنتج">
        <p className="text-sm text-muted mb-3">يربط هذا الجدول كمية الجريد التي يحتاجها كل منتج (من جدول الكميات) بدفعات الجريد المتاحة حاليًا في سوق المخلفات. الأرقام تقديرية للتخطيط.</p>
        <div className="grid md:grid-cols-2 gap-3">
          {PRODUCTS.filter((p) => p.spec).map((p) => {
            const need = p.spec.raw_jareed;
            const have = avail.filter((r) => r.material === 'midribs').reduce((s, r) => s + r.quantity, 0);
            const pct = need ? Math.min(100, Math.round((have / need) * 100)) : 0;
            return (
              <div key={p.code} className="card p-4">
                <div className="flex items-start gap-3">
                  {p.images?.studio && <img src={p.images.studio} alt="" className="w-20 h-14 rounded-lg object-cover bg-sand" />}
                  <div className="flex-1 min-w-0">
                    <div className="font-bold">{p.name} <span className="text-xs text-muted num">{p.code}</span></div>
                    <div className="text-xs text-muted">جريد خام مطلوب: <span className="num">{fmtKg(need)}</span> · المتاح في السوق: <span className="num">{fmtKg(have)}</span></div>
                  </div>
                </div>
                <div className="mt-3 h-2.5 rounded-full bg-sand overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`تغطية الجريد لـ ${p.name}`}>
                  <div className={`h-full ${pct >= 100 ? 'bg-olive' : 'bg-gold'}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="num">{pct >= 100 ? 'الكمية متوفرة لوحدة واحدة' : `تغطية ${pct}٪ — يلزم ${fmtKg(Math.max(0, need - have))} إضافية`}</span>
                  <span className="text-muted">التكلفة التقديرية: <span className="num">{Math.round(p.spec.cost.low).toLocaleString('en-US')}–{Math.round(p.spec.cost.high).toLocaleString('en-US')}</span> ر.س</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link to={`/products/${p.id}`} className="btn btn-ghost btn-sm"><Factory size={15} />خطوات التصنيع والتكلفة</Link>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {toVerify.length > 0 && (
        <Section title="توريدات بانتظار توثيق الوزن">
          <div className="grid md:grid-cols-2 gap-3">
            {toVerify.map((r) => (
              <div key={r.id} className="card p-4 flex items-center gap-3">
                <img src={r.image} alt="" className="w-16 h-16 rounded-xl object-cover" />
                <div className="flex-1"><div className="font-bold">{WASTE_MATERIALS[r.material].ar} · <span className="num">{fmtKg(r.quantity)}</span></div>
                  <div className="text-xs text-muted">{supplierLabel({ ...r, supplierId: state.farmer.id })} · الجهة: {derived.companyName(r.buyer)}</div></div>
                <button className="btn btn-primary btn-sm" onClick={() => { setVerifyRec(r); setKg(String(r.quantity)); }}><Scale size={15} />توثيق الوزن</button>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section title="دفعات المخلفات" action={<button className="btn btn-ghost btn-sm" onClick={exportCSV}><Download size={15} />CSV</button>}>
        <div className="card p-3 mb-3 flex flex-wrap items-center gap-2 text-sm">
          <Filter size={15} className="text-muted" />
          <select className="input !w-auto !py-1.5" value={f.material} onChange={(e) => setF({ ...f, material: e.target.value })} aria-label="المادة">
            <option value="all">كل المواد</option>{Object.values(WASTE_MATERIALS).map((m) => <option key={m.id} value={m.id}>{m.ar}</option>)}
          </select>
          <select className="input !w-auto !py-1.5" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} aria-label="الموقع">
            <option value="all">كل المواقع</option>{Object.values(LOCATIONS).map((m) => <option key={m.id} value={m.id}>{m.ar}</option>)}
          </select>
          <div className="flex flex-wrap gap-1.5">{['available', 'reserved', 'delivered', 'verified', 'all'].map((s) => <Pill key={s} active={f.status === s} onClick={() => setF({ ...f, status: s })}>{s === 'all' ? 'الكل' : STATUS[s].ar}</Pill>)}</div>
        </div>
        {list.length === 0 ? <Empty icon={Package} title="لا توجد دفعات بهذه المواصفات" /> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {list.map((r) => (
              <div key={r.id} className="card overflow-hidden">
                <img src={r.image} alt="" className="w-full h-32 object-cover bg-sand-soft" loading="lazy" />
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2"><div className="font-bold">{WASTE_MATERIALS[r.material].ar}</div><Tone tone={STATUS[r.status].tone}>{STATUS[r.status].ar}</Tone></div>
                  <div className="text-sm num mt-0.5">{fmtKg(r.quantity)} · {QUALITIES[r.quality].ar}</div>
                  <div className="text-xs text-muted mt-1 flex items-center gap-1"><MapPin size={12} />{LOCATIONS[r.location].ar} · {supplierLabel(r)}</div>
                  {r.buyer && <div className="text-xs mt-1">محجوزة لـ: <b>{derived.companyName(r.buyer)}</b></div>}
                  <div className="mt-3 flex gap-2">
                    {r.status === 'available' && <button className="btn btn-primary btn-sm flex-1" onClick={() => { actions.reserve(r.id, me); toast(`تم حجز الدفعة باسم ${myName}`); }}>حجز الدفعة</button>}
                    {r.status === 'reserved' && r.buyer === me && <button className="btn btn-ghost btn-sm flex-1" onClick={() => { actions.release(r.id); toast('تم إلغاء الحجز', 'info'); }}>إلغاء الحجز</button>}
                    {r.status === 'reserved' && r.supplierId === state.farmer.id && <span className="text-xs text-muted self-center">بانتظار تسليم المزارع</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="طلبات التعاون على المنتجات">
          {state.requests.length === 0 ? <Empty icon={Handshake} title="لا توجد طلبات" text="أرسل طلبًا من صفحة أي منتج." /> : (
            <div className="space-y-2">
              {state.requests.map((q) => {
                const prod = productById(q.product);
                return (
                  <div key={q.id} className="card p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div><div className="font-bold"><Link className="hover:underline" to={`/products/${prod?.id}`}>{prod?.name}</Link>{q.units ? <span className="text-muted font-normal num"> × {q.units}</span> : null}</div>
                        <div className="text-xs text-muted">{derived.companyName(q.company)} · {fmtDate(q.createdAt)}{q.site ? ` · ${q.site}` : ''}</div></div>
                      <Tone tone={REQ_STATUS[q.status].tone}>{REQ_STATUS[q.status].ar}</Tone>
                    </div>
                    {q.message && <p className="text-sm mt-2">{q.message}</p>}
                    {q.status === 'pending' && (
                      <div className="flex gap-2 mt-2">
                        <button className="btn btn-ghost btn-sm" onClick={() => { actions.setRequestStatus(q.id, 'accepted'); toast('تم قبول الطلب'); }}><CheckCircle2 size={15} />قبول</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => { actions.setRequestStatus(q.id, 'declined'); toast('تم رفض الطلب', 'info'); }}><XCircle size={15} />رفض</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Section>

        <Section title="التركيبات والقصص السياحية" action={<button className="btn btn-gold btn-sm" onClick={() => setInstOpen(true)}><QrCode size={15} />تأكيد تركيب جديد</button>}>
          {state.installations.length === 0 ? <Empty icon={QrCode} title="لا توجد تركيبات مؤكدة بعد" text="عند تأكيد تركيب منتج، تُنشأ صفحة قصة عامة ورمز QR يمكن طباعته في الموقع." /> : (
            <div className="space-y-2">
              {state.installations.map((i) => (
                <div key={i.id} className="card p-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0"><div className="font-bold truncate">{productById(i.product)?.name} — {i.site}</div>
                    <div className="text-xs text-muted">{i.region} · <span className="ltr">{i.ref}</span> · {i.verified ? `مواد موثّقة ${fmtKg(i.kg)}` : 'بدون توريد موثّق'}</div></div>
                  <button className="btn btn-ghost btn-sm" onClick={() => setCreated(i)}><QrCode size={15} />QR</button>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      <Modal open={Boolean(verifyRec)} onClose={() => setVerifyRec(null)} title="توثيق الاستلام بالوزن">
        {verifyRec && (
          <form onSubmit={doVerify} className="space-y-3">
            <div className="text-sm">{WASTE_MATERIALS[verifyRec.material].ar} — الكمية المسجّلة: <b className="num">{fmtKg(verifyRec.quantity)}</b></div>
            <div><label className="label" htmlFor="vkg">الوزن الفعلي المستلم (كجم)</label><input id="vkg" type="number" min="1" step="1" className="input num" value={kg} onChange={(e) => setKg(e.target.value)} autoFocus /></div>
            <Notice>تُحسب مكافأة التوريد الموثّق تلقائيًا من الوزن المعتمد (مثال: 250 كجم سعف ممتاز = 200 نقطة) وتُضاف مرة واحدة فقط.</Notice>
            <button className="btn btn-primary w-full" type="submit"><Scale size={17} />اعتماد الوزن</button>
          </form>
        )}
      </Modal>

      <Modal open={instOpen} onClose={() => setInstOpen(false)} title="تأكيد تركيب منتج">
        <form onSubmit={doInstall} className="space-y-3">
          <div><label className="label" htmlFor="ip">المنتج</label>
            <select id="ip" className="input" value={inst.product} onChange={(e) => setInst({ ...inst, product: e.target.value })}>{PRODUCTS.map((p) => <option key={p.code} value={p.code}>{p.code} — {p.name}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="is">اسم موقع التركيب</label><input id="is" className="input" placeholder="مثال: ساحة الزوار" value={inst.site} onChange={(e) => setInst({ ...inst, site: e.target.value })} /></div>
            <div><label className="label" htmlFor="ir">المنطقة</label><select id="ir" className="input" value={inst.region} onChange={(e) => setInst({ ...inst, region: e.target.value })}>{Object.values(LOCATIONS).map((l) => <option key={l.id} value={l.id}>{l.ar}</option>)}</select></div>
          </div>
          <div><label className="label" htmlFor="isrc">ربط بتوريد موثّق (اختياري)</label>
            <select id="isrc" className="input" value={inst.source} onChange={(e) => setInst({ ...inst, source: e.target.value })}>
              <option value="">بدون — لن تُعرض كمية موثّقة</option>
              {verifiedSources.map((r) => <option key={r.id} value={r.id}>{WASTE_MATERIALS[r.material].ar} — {fmtKg(r.verifiedKg)} ({fmtDate(r.verifiedAt)})</option>)}
            </select></div>
          <Notice>صفحة القصة عامة: تعرض المنتج والمنطقة والكمية الموثّقة فقط، ولا تعرض اسم المزارع أو بياناته إلا إذا فُعّل ذلك صراحةً في الإعدادات.</Notice>
          <button className="btn btn-primary w-full" type="submit"><QrCode size={17} />تأكيد وإنشاء القصة</button>
        </form>
      </Modal>

      <Modal open={Boolean(created)} onClose={() => setCreated(null)} title="رمز QR للقصة السياحية">
        {created && (() => {
          const u = storyUrl(created, { showFarm: state.settings.storyShowFarm });
          return (
            <div className="text-center space-y-3">
              <div className="flex justify-center"><QR value={u} size={220} filename={`madar-story-${created.ref}.png`} /></div>
              <div className="text-xs text-muted break-all ltr">{u}</div>
              <div className="grid grid-cols-2 gap-2">
                <a className="btn btn-primary btn-sm" href={u} target="_blank" rel="noreferrer">فتح صفحة القصة</a>
                <button className="btn btn-ghost btn-sm" onClick={async () => { try { await navigator.clipboard.writeText(u); toast('تم نسخ الرابط'); } catch { toast('تعذّر النسخ', 'error'); } }}>نسخ الرابط</button>
              </div>
              <p className="text-xs text-muted">بيانات القصة مضمّنة في الرابط نفسه، لذا تفتح على أي هاتف دون خادم.</p>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}

function productTopMaterial(code) {
  const p = productById(code);
  const order = Object.entries(p?.raw || {}).filter(([k]) => k !== 'trunk').sort((a, b) => b[1] - a[1]);
  const key = order[0]?.[0];
  return Object.values(WASTE_MATERIALS).find((m) => m.key === key)?.id || 'fronds';
}
