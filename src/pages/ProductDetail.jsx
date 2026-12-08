import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router';
import { ScanLine, Download, FileText, Ruler, Clock, Layers, Hammer, StickyNote, Handshake, Box, Image as ImageIcon, PencilRuler, Smartphone } from 'lucide-react';
import { productById, formatDims, fmtKg, fmtBytes, PALM_PARTS } from '../data/catalog';
import { DEMO_COMPANIES } from '../data/demo';
import { useApp } from '../state/AppState';
import { PageHeader, Section, Tone, Modal, Notice, Empty, DemoBadge } from '../components/ui';
import ModelStage from '../components/ModelStage';
import QR from '../components/QR';
import { downloadCSV } from '../lib/files';

const TABS = [
  { id: '3d', ar: 'النموذج 3D', icon: Box },
  { id: 'images', ar: 'الصور', icon: ImageIcon },
  { id: 'bom', ar: 'جدول الكميات', icon: Layers },
  { id: 'drawings', ar: 'الرسومات', icon: PencilRuler },
  { id: 'assembly', ar: 'التجميع', icon: Hammer },
  { id: 'files', ar: 'الملفات', icon: Download },
];

const IMG_LABEL = { hero: 'المنظور الرئيسي', closeup: 'لقطة قريبة', context: 'في الموقع', exploded: 'تفكيك المكونات', board: 'لوحة المواد', cutout: 'الصورة المعزولة' };

export default function ProductDetail() {
  const { id } = useParams();
  const p = productById(id);
  const { actions, toast } = useApp();
  const [tab, setTab] = useState('3d');
  const [reqOpen, setReqOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [form, setForm] = useState({ company: 'c2', units: 1, site: '', message: '' });

  const palmRows = useMemo(() => Object.entries(p?.palm || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]), [p]);
  if (!p) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty title="المنتج غير موجود" action={<Link to="/products" className="btn btn-primary">كل المنتجات</Link>} /></div>;
  const arUrl = `${window.location.origin}/ar/${p.id}`;
  const totalPalm = palmRows.reduce((s, [, v]) => s + v, 0);
  const totalRaw = Object.values(p.raw || {}).reduce((s, v) => s + v, 0);
  const images = Object.entries(p.images || {}).filter(([k]) => k !== 'cutout' || !p.images.hero);

  const exportBOM = () => downloadCSV(p.bom, [
    { label: 'group', key: 'group' }, { label: 'item', key: 'item' }, { label: 'material', key: 'material' }, { label: 'material_ar', key: 'material_ar' },
    { label: 'palm_part', key: 'palm_part' }, { label: 'qty', key: 'qty' }, { label: 'size_mm', key: 'size_mm' }, { label: 'mass_kg', key: 'mass_kg' },
  ], `${p.code}_BOM.csv`);

  const submit = (e) => {
    e.preventDefault();
    if (!form.site.trim()) { toast('أدخل موقع التركيب المقترح', 'error'); return; }
    actions.addRequest({ company: form.company, product: p.code, units: Number(form.units) || 1, site: form.site.trim(), message: form.message.trim() });
    setReqOpen(false);
    setForm({ company: 'c2', units: 1, site: '', message: '' });
    toast('تم إرسال طلب التعاون (محفوظ في هذا المتصفح). يمكن متابعته من بوابة الشركات.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
      <nav className="text-sm text-muted mb-3"><Link to="/products" className="hover:text-olive">المنتجات</Link> / <span className="ltr">{p.code}</span></nav>
      <PageHeader eyebrow={p.categoryAr} title={p.name} subtitle={p.tagline}
        actions={<>
          {p.available3D && <Link to={`/ar/${p.id}`} className="btn btn-gold"><ScanLine size={18} />اعرض في موقعي</Link>}
          <button className="btn btn-primary" onClick={() => setReqOpen(true)}><Handshake size={18} />طلب تعاون</button>
        </>}>
        <div className="flex flex-wrap gap-2 mt-3">
          <span className="chip bg-white border border-line ltr text-xs">{p.code} · {p.nameEn}</span>
          {p.reconstruction && <Tone tone="gold">إعادة بناء مفاهيمية من ملف مرجعي مرفوع</Tone>}
          <Tone tone="muted">تصميم مفاهيمي — يحتاج اعتمادًا هندسيًا قبل التصنيع</Tone>
        </div>
      </PageHeader>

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
                const label = src.split('/').pop().replace(/\.\w+$/, '').replace(/_/g, ' ');
                return (
                  <button key={src} className="card overflow-hidden text-start bg-white" onClick={() => setLightbox({ src, label })}>
                    <img src={src} alt={label} loading="lazy" className="w-full aspect-[4/3] object-contain bg-white" />
                    <div className="p-2 text-xs ltr text-start border-t border-line">{label}</div>
                  </button>
                );
              })}
            </div>
          ) : <Empty icon={PencilRuler} title="الرسومات قيد الإعداد" text={p.files.some((f) => f.kind === 'pdf') ? 'يمكنك تنزيل ملف PDF من تبويب الملفات.' : 'لم تُولَّد رسومات لهذا المنتج بعد.'} />)}

          {tab === 'assembly' && (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="card p-4"><h3 className="font-bold mb-2 flex items-center gap-2"><Hammer size={17} className="text-gold" />خطوات التجميع</h3>
                <ol className="list-decimal ps-5 space-y-1.5 text-sm">{p.assemblyAr.map((s) => <li key={s}>{s}</li>)}</ol></div>
              <div className="card p-4"><h3 className="font-bold mb-2 flex items-center gap-2"><StickyNote size={17} className="text-gold" />ملاحظات فنية</h3>
                <ul className="list-disc ps-5 space-y-1.5 text-sm">{p.notesAr.map((s) => <li key={s}>{s}</li>)}</ul></div>
              {p.manufacturing_en && <div className="card p-4 md:col-span-2"><h3 className="font-bold mb-2">Manufacturing notes (EN)</h3><p className="text-sm ltr text-start whitespace-pre-line">{p.manufacturing_en}</p></div>}
            </div>
          )}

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

      <Modal open={reqOpen} onClose={() => setReqOpen(false)} title={`طلب تعاون — ${p.name}`}>
        <form onSubmit={submit} className="space-y-3">
          <Notice tone="warn">الجهات في هذا العرض <b>تجريبية وخيالية</b>. يُحفظ الطلب في متصفحك فقط ولا يُرسل لأي جهة حقيقية.</Notice>
          <div><label className="label" htmlFor="rc">الجهة الطالبة <DemoBadge className="ms-1" /></label>
            <select id="rc" className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })}>
              {DEMO_COMPANIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="ru">عدد الوحدات</label><input id="ru" type="number" min="1" max="100" className="input num" value={form.units} onChange={(e) => setForm({ ...form, units: e.target.value })} /></div>
            <div><label className="label" htmlFor="rs">موقع التركيب</label><input id="rs" className="input" placeholder="مثال: ساحة الاستقبال" value={form.site} onChange={(e) => setForm({ ...form, site: e.target.value })} /></div>
          </div>
          <div><label className="label" htmlFor="rm">ملاحظات</label><textarea id="rm" rows="3" className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
          <button className="btn btn-primary w-full" type="submit"><Handshake size={18} />إرسال الطلب</button>
        </form>
      </Modal>
      <Modal open={Boolean(lightbox)} onClose={() => setLightbox(null)} title={lightbox?.label || ''} wide>
        {lightbox && <><img src={lightbox.src} alt={lightbox.label} className="w-full rounded-2xl bg-white" /><a href={lightbox.src} download className="btn btn-ghost w-full mt-3"><Download size={16} />تنزيل الصورة</a></>}
      </Modal>
    </div>
  );
}
