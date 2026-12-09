import { useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { ScanLine, Download, FileText, Ruler, Clock, Layers, Hammer, StickyNote, Handshake, Box, Image as ImageIcon, PencilRuler, Smartphone, ClipboardList, Factory, Calculator, Palette, Wrench, Leaf } from 'lucide-react';
import { productById, formatDims, fmtKg, fmtBytes, PALM_PARTS } from '../../data/catalog';
import { WorkflowStrip } from './Dashboard';
import { useApp } from '../../state/AppState';
import { PageHeader, Section, Tone, Modal, Notice, Empty } from '../../components/ui';
import ModelStage from '../../components/ModelStage';
import QR from '../../components/QR';
import { downloadCSV } from '../../lib/files';

const MAKE_AR = ['جمع المخلفات الزراعية وفرزها', 'التنظيف والتجفيف', 'معالجة المواد وتحضيرها', 'تشكيل العناصر الإنشائية',
  'النسج والتجميع', 'التثبيت وربط المكونات', 'تطبيق التشطيبات الواقية', 'التركيب النهائي في الموقع'];

const TABS = [
  { id: '3d', ar: 'النموذج 3D', icon: Box },
  { id: 'images', ar: 'الصور', icon: ImageIcon },
  { id: 'specs', ar: 'المواصفات والمواد', icon: ClipboardList },
  { id: 'drawings', ar: 'الرسومات الفنية', icon: PencilRuler },
  { id: 'bom', ar: 'جدول الكميات BOQ', icon: Layers },
  { id: 'make', ar: 'التصنيع والتركيب', icon: Factory },
  { id: 'cost', ar: 'التكلفة التقديرية', icon: Calculator },
  { id: 'files', ar: 'الملفات', icon: Download },
];

const IMG_LABEL = {
  studio: 'المنتج وحده (خلفية بسيطة)', hero: 'مركّب في وجهة سياحية بالمدينة المنورة', people: 'الزوار يتفاعلون مع المنتج',
  dining: 'الجلوس وتناول الطعام تحت الظل', closeup: 'تفاصيل ملمس المادة', detail: 'تفاصيل الإنشاء والتركيب',
  context: 'المنتج في محيطه', exploded: 'تفكيك المكونات', board: 'لوحة المواد', cutout: 'الصورة المعزولة',
};
const DRW_LABEL = { plan: 'المسقط الأفقي', front: 'الواجهة الأمامية', side: 'الواجهة الجانبية', section: 'القطاعات', details: 'تفاصيل الوصلات' };
const sar = (v) => (v == null ? '' : Math.round(v).toLocaleString('en-US'));

function SpecTable({ head, rows, cols }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm" style={{ minWidth: cols || 560 }}>
        <thead className="bg-sand-soft text-muted"><tr>{head.map((h) => <th key={h} className="p-2.5 text-start ltr">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line align-top">{r.map((c, j) => <td key={j} className="p-2.5 ltr text-start">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const p = productById(id);
  const { actions, toast, derived } = useApp();
  const navTo = useNavigate();
  const [tab, setTab] = useState('3d');
  const [reqOpen, setReqOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [form, setForm] = useState({ units: 1, site: '', city: 'المدينة المنورة', message: '', supplyIds: [] });

  const palmRows = useMemo(() => Object.entries(p?.palm || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]), [p]);
  if (!p) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty title="المنتج غير موجود" action={<Link to="/company/products" className="btn btn-primary">التصاميم والمنتجات</Link>} /></div>;
  const arUrl = `${window.location.origin}/ar/${p.id}`;
  const totalPalm = palmRows.reduce((s, [, v]) => s + v, 0);
  const totalRaw = Object.values(p.raw || {}).reduce((s, v) => s + v, 0);
  const ORDER = ['studio', 'hero', 'people', 'dining', 'closeup', 'detail', 'context', 'exploded', 'board', 'cutout'];
  const images = Object.entries(p.images || {}).filter(([k]) => k !== 'cutout' || !p.images.hero)
    .sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));

  const exportBOM = () => downloadCSV(p.bom, [
    { label: 'group', key: 'group' }, { label: 'item', key: 'item' }, { label: 'material', key: 'material' }, { label: 'material_ar', key: 'material_ar' },
    { label: 'palm_part', key: 'palm_part' }, { label: 'qty', key: 'qty' }, { label: 'size_mm', key: 'size_mm' }, { label: 'mass_kg', key: 'mass_kg' },
  ], `${p.code}_BOM.csv`);

  const completedSupplies = derived.companyRequests.filter((r) => r.status === 'completed');
  const submit = (e) => {
    e.preventDefault();
    if (!form.site.trim()) { toast('أدخل موقع التركيب المقترح', 'error'); return; }
    const units = Math.max(1, Math.min(50, Number(form.units) || 1));
    const id = actions.addProject({ product: p.code, units, site: form.site.trim(), city: form.city.trim() || 'المدينة المنورة', notes: form.message.trim(), supplyIds: form.supplyIds });
    setReqOpen(false);
    setForm({ units: 1, site: '', city: 'المدينة المنورة', message: '', supplyIds: [] });
    toast(`تم إنشاء طلب التصنيع ${id} — تابعه من «المشاريع»`);
    navTo('/company/projects');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
      <nav className="text-sm text-muted mb-3"><Link to="/company/products" className="hover:text-olive">التصاميم والمنتجات</Link> / <span className="ltr">{p.code}</span></nav>
      <PageHeader eyebrow={p.categoryAr} title={p.name} subtitle={p.tagline}
        actions={<>
          {p.available3D && <Link to={`/ar/${p.id}`} className="btn btn-gold" data-testid="ar-button"><ScanLine size={18} />اعرض التصميم في موقعي</Link>}
          <button className="btn btn-primary" onClick={() => setReqOpen(true)}><Handshake size={18} />طلب تصنيع</button>
        </>}>
        <div className="flex flex-wrap gap-2 mt-3">
          <span className="chip bg-white border border-line ltr text-xs">{p.code} · {p.nameEn}</span>
          {p.reconstruction && <Tone tone="gold">إعادة بناء مفاهيمية من ملف مرجعي مرفوع</Tone>}
          <Tone tone="muted">تصميم مفاهيمي — يحتاج اعتمادًا هندسيًا قبل التصنيع</Tone>
        </div>
      </PageHeader>

      <WorkflowStrip className="mb-5" />
      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="min-w-0">
          <div className="flex gap-1 overflow-x-auto pb-2 mb-3 -mx-1 px-1" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={`chip border px-3 py-2 text-sm whitespace-nowrap ${tab === t.id ? 'bg-olive text-white border-olive' : 'bg-white border-line'}`}>
                <t.icon size={15} />{t.ar}
              </button>
            ))}
          </div>

          {tab === '3d' && (p.available3D ? <ModelStage product={p} height={560} /> : <Empty icon={Box} title="النموذج ثلاثي الأبعاد قيد الإعداد" text="لم يُصدَّر ملف الويب لهذا المنتج بعد. لن نعرض نموذجًا بديلًا غير صحيح." />)}

          {tab === 'images' && (images.length ? (
            <div className="grid sm:grid-cols-2 gap-3">
              {images.map(([k, src]) => (
                <button key={k} className="card overflow-hidden text-start" onClick={() => setLightbox({ src, label: IMG_LABEL[k] || k })}>
                  <img src={src} alt={IMG_LABEL[k] || k} loading="lazy" className="w-full aspect-[16/10] object-cover bg-sand-soft" />
                  <div className="p-2 text-sm font-bold">{IMG_LABEL[k] || k}</div>
                </button>
              ))}
            </div>
          ) : <Empty title="الصور قيد الإعداد" />)}
          {tab === 'images' && images.length > 0 && <p className="text-xs text-muted mt-2">صور مُصيَّرة من النموذج ثلاثي الأبعاد بمحرك Cycles (Blender) — ليست صورًا فوتوغرافية لمنتج منفَّذ.</p>}

          {tab === 'specs' && (p.spec ? (
            <div className="space-y-5">
              <div className="card p-4">
                <h3 className="font-bold mb-2">فكرة التصميم</h3>
                <p className="text-sm leading-7">{p.spec.concept_ar}</p>
                <div className="ltr text-start text-sm text-muted mt-2 space-y-2">{p.spec.concept.map((c) => <p key={c}>{c}</p>)}</div>
                <p className="text-xs text-muted mt-2 ltr text-start"><b>Reference:</b> {p.spec.reference}</p>
              </div>
              <div><h3 className="font-bold mb-2 flex items-center gap-2"><Ruler size={17} className="text-gold" />الأبعاد</h3>
                <SpecTable head={['Dimension', 'Value']} rows={p.spec.dims} /></div>
              <div><h3 className="font-bold mb-2 flex items-center gap-2"><Leaf size={17} className="text-gold" />المخلفات الزراعية المستخدمة</h3>
                <SpecTable head={['Palm residue', 'Source', 'Used for', 'Quantity / unit']} rows={p.spec.waste} cols={760} />
                <p className="text-xs text-muted mt-1 ltr text-start">{p.spec.waste_note}</p></div>
              <div><h3 className="font-bold mb-2 flex items-center gap-2"><Layers size={17} className="text-gold" />مواصفات المواد</h3>
                <SpecTable head={['Component', 'Material', 'Specification', 'Finish', 'Colour']} rows={p.spec.materials} cols={860} /></div>
              <div><h3 className="font-bold mb-2 flex items-center gap-2"><Palette size={17} className="text-gold" />لوحة ألوان المواد</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{p.spec.palette.map(([n, hx, use]) => (
                  <div key={n} className="card overflow-hidden"><div className="h-16" style={{ background: hx }} />
                    <div className="p-2 ltr text-start"><div className="font-bold text-sm">{n}</div><div className="text-xs text-muted">{hx}</div><div className="text-xs mt-1">{use}</div></div></div>))}</div></div>
              <div><h3 className="font-bold mb-2">الأداء الفني (أهداف تحتاج تحققًا)</h3>
                <SpecTable head={['Topic', 'Target / note']} rows={p.spec.tech} /></div>
            </div>
          ) : <Empty title="المواصفات قيد الإعداد" />)}

          {tab === 'make' && (p.spec ? (
            <div className="space-y-4">
              <ol className="grid md:grid-cols-2 gap-3">
                {p.spec.manufacturing.map((m, i) => (
                  <li key={m.title} className="card p-4">
                    <div className="flex items-center gap-2"><span className="w-8 h-8 rounded-full bg-olive text-white grid place-items-center font-bold num shrink-0">{i + 1}</span>
                      <div><h3 className="font-bold">{MAKE_AR[i] || m.title}</h3><div className="text-xs text-muted ltr text-start">{m.title}</div></div></div>
                    <div className="text-xs text-gold font-bold mt-1">المدة: <span className="ltr inline-block">{m.duration}</span></div>
                    <ul className="list-disc ps-5 mt-2 space-y-1 text-sm ltr text-start">{m.steps.map((t) => <li key={t}>{t}</li>)}</ul>
                  </li>
                ))}
              </ol>
              <div><h3 className="font-bold mb-2 flex items-center gap-2"><Wrench size={17} className="text-gold" />البراغي وتفاصيل الوصلات</h3>
                <SpecTable head={['Ref', 'Connection', 'Fixing / screw', 'Qty', 'Note']} rows={p.spec.fixings} cols={860} /></div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="card p-4"><h3 className="font-bold mb-2 flex items-center gap-2"><Hammer size={17} className="text-gold" />خطوات التركيب في الموقع</h3>
                  <ol className="list-decimal ps-5 space-y-1.5 text-sm">{p.assemblyAr.map((t) => <li key={t}>{t}</li>)}</ol></div>
                <div className="card p-4"><h3 className="font-bold mb-2 flex items-center gap-2"><StickyNote size={17} className="text-gold" />ملاحظات فنية</h3>
                  <ul className="list-disc ps-5 space-y-1.5 text-sm">{p.notesAr.map((t) => <li key={t}>{t}</li>)}</ul></div>
              </div>
            </div>
          ) : <Empty title="بيانات التصنيع قيد الإعداد" />)}

          {tab === 'cost' && (p.spec ? (
            <div className="space-y-4">
              <Notice tone="warn">تكلفة إنتاج <b>تقديرية</b> لوحدة أولى (نموذج أولي) بالريال السعودي، محسوبة من كميات النموذج وأسعار وحدات مفترضة (المدينة المنورة 2026، دون ضريبة القيمة المضافة). ليست عرض سعر.</Notice>
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="card p-4"><div className="text-xs text-muted">التكلفة التقديرية</div><div className="text-2xl font-extrabold text-olive-deep num">{sar(p.spec.cost.total)} <span className="text-sm">ر.س</span></div></div>
                <div className="card p-4"><div className="text-xs text-muted">النطاق المتوقع</div><div className="text-lg font-bold num">{sar(p.spec.cost.low)} – {sar(p.spec.cost.high)}</div></div>
                <div className="card p-4"><div className="text-xs text-muted">ساعات العمل</div><div className="text-lg font-bold num">{p.spec.cost.labour_hours} ساعة</div></div>
              </div>
              <SpecTable head={['Cost element', 'SAR']} rows={[
                ['Palm-derived materials (jareed, treatment, lif)', sar(p.spec.cost.palm_materials)],
                ['Structure & supporting materials', sar(p.spec.cost.materials - p.spec.cost.palm_materials)],
                ['Labour (8 manufacturing steps)', sar(p.spec.cost.labour)],
                ['Plant & transport', sar(p.spec.cost.plant)],
                ['Workshop overheads 15%', sar(p.spec.cost.overhead)],
                ['Contingency 10%', sar(p.spec.cost.contingency)],
                [<b key="t">ESTIMATED PRODUCTION COST</b>, <b key="v">{sar(p.spec.cost.total)}</b>],
              ]} />
              <div><h3 className="font-bold mb-2">العمالة حسب خطوة التصنيع</h3>
                <SpecTable head={['Step', 'Task', 'Hours', 'SAR']} rows={p.spec.labour.map((l) => [l.step, l.task, l.hours, sar(l.sar)])} cols={700} /></div>
              <details className="card p-4"><summary className="font-bold cursor-pointer">افتراضات أسعار الوحدات</summary>
                <ul className="mt-2 text-sm ltr text-start space-y-1">{p.spec.rates.map(([k, v, d]) => <li key={k}>{d}: <b className="num">{v < 1 ? `${Math.round(v * 100)}%` : v}</b></li>)}</ul></details>
              <p className="text-xs text-muted ltr text-start">{p.spec.vat_note}</p>
            </div>
          ) : <Empty title="التكلفة قيد الإعداد" />)}

          {tab === 'bom' && p.spec && (
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2"><div className="text-sm text-muted">جدول الكميات BOQ لوحدة واحدة (مواد؛ العمالة في تبويب التكلفة)</div>
                {p.files.find((f) => f.label.startsWith('BOQ')) && <a className="btn btn-ghost btn-sm" href={p.files.find((f) => f.label.startsWith('BOQ')).path} download><Download size={15} />BOQ CSV</a>}</div>
              <SpecTable head={['Ref', 'Description', 'Unit', 'Qty', 'Rate', 'Amount (SAR)']} cols={820}
                rows={p.spec.boq.map((b) => (b.unit ? [b.ref, b.desc, b.unit, b.qty, b.rate, sar(b.amount)] : [<b key="r">{b.ref}</b>, <b key="d">{b.desc}</b>, '', '', '', '']))} />
              <h3 className="font-bold mt-4 mb-2 text-sm">{p.spec.category === 'furniture' ? 'جدول الخشب (مادة مساندة)' : 'جدول الحديد'}</h3>
              <SpecTable head={[p.spec.category === 'furniture' ? 'Timber item' : 'Steel item', 'kg']} rows={[...p.spec.steel, [<b key="s">Total</b>, <b key="k">{p.spec.category === 'furniture' ? Math.round(p.spec.timber_kg) : p.spec.steel_kg}</b>]]} />
              <h3 className="font-bold mt-5 mb-1 text-sm">قائمة المكوّنات المستخرجة من النموذج ثلاثي الأبعاد</h3>
            </div>
          )}
          {tab === 'bom' && (p.bom.length ? (
            <>
              <div className="flex items-center justify-between mb-2"><div className="text-sm text-muted">{p.bom.length} بندًا · مستخرجة من النموذج ثلاثي الأبعاد (الكتل تقديرية)</div><button className="btn btn-ghost btn-sm" onClick={exportBOM}><Download size={15} />تصدير CSV</button></div>
              <div className="card overflow-x-auto">
                <table className="w-full text-sm min-w-[640px]">
                  <thead className="bg-sand-soft text-muted"><tr><th className="p-2.5 text-start">المكوّن</th><th className="p-2.5 text-start">المادة</th><th className="p-2.5 text-start">جزء النخلة</th><th className="p-2.5 text-start">العدد</th><th className="p-2.5 text-start">المقاس (مم)</th><th className="p-2.5 text-start">الكتلة</th></tr></thead>
                  <tbody>{p.bom.map((b, i) => (
                    <tr key={i} className="border-t border-line align-top">
                      <td className="p-2.5"><div className="ltr text-start text-xs text-muted">{b.group}</div><div className="ltr text-start">{b.item}</div></td>
                      <td className="p-2.5">{b.material_ar}</td>
                      <td className="p-2.5 ltr text-start text-xs">{b.palm_part}</td>
                      <td className="p-2.5 num">{b.qty}</td>
                      <td className="p-2.5 num ltr text-start text-xs">{b.size_mm}</td>
                      <td className="p-2.5 num">{fmtKg(b.mass_kg)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </>
          ) : <Empty title="جدول الكميات قيد الإعداد" />)}

          {tab === 'drawings' && (p.drawings.length ? (
            <div className="grid sm:grid-cols-2 gap-3">
              {p.drawings.map((src) => {
                const key = src.split('/').pop().replace(/\.\w+$/, '').split('_').pop();
                const label = DRW_LABEL[key] || src.split('/').pop().replace(/\.\w+$/, '').replace(/_/g, ' ');
                return (
                  <button key={src} className="card overflow-hidden text-start bg-white" onClick={() => setLightbox({ src, label })}>
                    <img src={src} alt={label} loading="lazy" className="w-full aspect-[4/3] object-contain bg-white" />
                    <div className="p-2 text-xs ltr text-start border-t border-line">{label}</div>
                  </button>
                );
              })}
            </div>
          ) : <Empty icon={PencilRuler} title="الرسومات قيد الإعداد" text={p.files.some((f) => f.kind === 'pdf') ? 'يمكنك تنزيل ملف PDF من تبويب الملفات.' : 'لم تُولَّد رسومات لهذا المنتج بعد.'} />)}

          {tab === 'files' && (
            <div className="card divide-y divide-line">
              {p.files.length === 0 && <div className="p-4 text-sm text-muted">لا توجد ملفات منشورة لهذا المنتج بعد.</div>}
              {p.files.map((f) => (
                <a key={f.path} href={f.path} download className="flex items-center gap-3 p-3 hover:bg-sand-soft">
                  <FileText size={20} className="text-gold shrink-0" />
                  <span className="flex-1 min-w-0"><span className="block ltr text-start font-bold text-sm truncate">{f.label}</span><span className="block text-xs text-muted ltr text-start truncate">{f.path.split('/').pop()}</span></span>
                  <span className="text-xs text-muted num">{fmtBytes(f.bytes)}</span>
                  <Download size={17} className="text-olive" />
                </a>
              ))}
              <div className="p-3 text-xs text-muted">ملفات المصدر الكاملة (Blend/FBX/OBJ وحزمة D5) ضمن حزمة المشروع وليست منشورة على الموقع لحجمها.</div>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-4">
            <h3 className="font-bold mb-3">المواصفات</h3>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
              <dt className="text-muted flex items-center gap-1"><Ruler size={14} />الأبعاد الكلية</dt><dd className="font-bold num">{formatDims(p.dims)}</dd>
              <dt className="text-muted flex items-center gap-1"><Clock size={14} />مدة التنفيذ</dt><dd className="font-bold">{p.weeks[0]}–{p.weeks[1]} أسابيع (تقدير)</dd>
              {p.triangles && <><dt className="text-muted">مضلعات النموذج</dt><dd className="num">{p.triangles.toLocaleString('ar-SA-u-nu-latn')}</dd></>}
              <dt className="text-muted">مواد نخيلية</dt><dd className="font-bold num">{fmtKg(totalPalm)}</dd>
              <dt className="text-muted">مخلفات خام لازمة</dt><dd className="num">≈ {fmtKg(totalRaw)}</dd>
            </dl>
            {palmRows.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {palmRows.map(([k, v]) => (
                  <div key={k} className="text-xs">
                    <div className="flex justify-between"><span>{PALM_PARTS[k]?.ar || k}{PALM_PARTS[k] && !PALM_PARTS[k].fromFarm && ' *'}</span><span className="num">{fmtKg(v)}</span></div>
                    <div className="h-1.5 rounded bg-line mt-0.5"><div className="h-full rounded bg-olive" style={{ width: `${(v / totalPalm) * 100}%` }} /></div>
                  </div>
                ))}
                <p className="text-[11px] text-muted pt-1">* لا يأتي من مخلفات التقليم في المزرعة (جذوع نخيل مُزالة). الكتل تقديرية من حجوم النموذج وكثافات افتراضية.</p>
              </div>
            )}
          </div>
          <div className="card p-4">
            <h3 className="font-bold mb-1">الوصف</h3>
            <p className="text-sm leading-7">{p.description}</p>
          </div>
          {p.available3D && (
            <div className="card p-4 text-center hidden md:block">
              <h3 className="font-bold mb-1 flex items-center justify-center gap-2"><Smartphone size={17} />افتح على هاتفك</h3>
              <p className="text-xs text-muted mb-2">امسح الرمز لفتح عرض الواقع المعزز مباشرةً على الهاتف.</p>
              <div className="flex justify-center"><QR value={arUrl} size={170} filename={`${p.code}-ar-qr.png`} /></div>
            </div>
          )}
        </aside>
      </div>

      <Modal open={reqOpen} onClose={() => setReqOpen(false)} title={`طلب تصنيع — ${p.name}`}>
        <form onSubmit={submit} className="space-y-3">
          <Notice>يُنشئ مشروعًا في «المشاريع» لمتابعة التصميم والتصنيع والتركيب. محفوظ في هذا المتصفح فقط (نسخة تجريبية).</Notice>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="ru">عدد الوحدات</label><input id="ru" type="number" min="1" max="50" className="input num" value={form.units} onChange={(e) => setForm({ ...form, units: e.target.value })} /></div>
            <div><label className="label" htmlFor="rcity">المدينة</label><input id="rcity" className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          </div>
          <div><label className="label" htmlFor="rs">موقع التركيب (الوجهة السياحية)</label><input id="rs" className="input" placeholder="مثال: ساحة المطعم الخارجي — قباء" value={form.site} onChange={(e) => setForm({ ...form, site: e.target.value })} /></div>
          <fieldset>
            <legend className="label">ربط بتوريدات مكتملة <span className="text-muted font-normal text-xs">(اختياري — لإثبات مصدر المادة في قصة المنتج)</span></legend>
            {completedSupplies.length === 0 ? <p className="text-xs text-muted">لا توجد توريدات مكتملة لمنشأتكم بعد.</p> : (
              <div className="space-y-1.5">{completedSupplies.map((r) => (
                <label key={r.id} className="flex items-center gap-2 text-sm p-2 rounded-xl border border-line bg-white">
                  <input type="checkbox" className="accent-[#3D4A26]" checked={form.supplyIds.includes(r.id)} onChange={(e) => setForm({ ...form, supplyIds: e.target.checked ? [...form.supplyIds, r.id] : form.supplyIds.filter((x) => x !== r.id) })} />
                  <code className="ltr text-xs">{r.id}</code> — <span className="num">{fmtKg(r.receivedKg)}</span>
                </label>
              ))}</div>
            )}
          </fieldset>
          <div><label className="label" htmlFor="rm">ملاحظات</label><textarea id="rm" rows="2" className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
          <button className="btn btn-primary w-full" type="submit" data-testid="submit-project"><Handshake size={18} />إرسال طلب التصنيع</button>
        </form>
      </Modal>
      <Modal open={Boolean(lightbox)} onClose={() => setLightbox(null)} title={lightbox?.label || ''} wide>
        {lightbox && <><img src={lightbox.src} alt={lightbox.label} className="w-full rounded-2xl bg-white" /><a href={lightbox.src} download className="btn btn-ghost w-full mt-3"><Download size={16} />تنزيل الصورة</a></>}
      </Modal>
    </div>
  );
}
