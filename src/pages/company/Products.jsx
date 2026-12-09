import { Link } from 'react-router';
import { Box, Ruler, ScanLine, FileDown, Leaf, ArrowLeft } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { PRODUCTS, formatDims, fmtKg, PALM_PARTS } from '../../data/catalog';
import { PageHeader, Notice, Tone } from '../../components/ui';
import { WorkflowStrip } from './Dashboard';
import ModelLibrary from '../../components/ModelLibrary';

const sar = (v) => Math.round(v).toLocaleString('en-US');

export function ProductCard({ p, midribsKg }) {
  const pdf = p.files.find((f) => f.path.endsWith('.pdf'));
  const raw = Object.entries(p.raw || {}).filter(([, v]) => v > 0);
  const need = p.spec?.raw_jareed || p.raw?.jareed || 0;
  const cover = need ? Math.min(1, midribsKg / need) : 0;
  return (
    <article className="card overflow-hidden flex flex-col" data-product={p.code}>
      <Link to={`/company/products/${p.id}`} className="aspect-[16/10] bg-sand-soft relative block overflow-hidden group">
        {p.image && <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500" />}
        <span className="absolute top-3 right-3 chip bg-white/95 border border-line ltr text-xs">{p.code}</span>
      </Link>
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-extrabold text-lg text-olive"><Link to={`/company/products/${p.id}`}>{p.name}</Link></h3>
        <p className="text-sm text-muted mt-1">{p.tagline}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm mt-4">
          <dt className="text-muted flex items-center gap-1"><Ruler size={14} />الأبعاد</dt><dd className="font-bold num">{formatDims(p.dims)}</dd>
          <dt className="text-muted flex items-center gap-1"><Leaf size={14} />المخلفات المستخدمة</dt>
          <dd>{raw.map(([k, v]) => <div key={k}>{PALM_PARTS[k]?.ar}: <b className="num">{fmtKg(v)}</b> <span className="text-xs text-muted">مخلفات خام/وحدة</span></div>)}</dd>
          {p.spec?.cost && <><dt className="text-muted">التكلفة التقديرية</dt><dd className="num">{sar(p.spec.cost.low)}–{sar(p.spec.cost.high)} ر.س</dd></>}
        </dl>
        <div className="mt-3 text-xs">
          <div className="flex justify-between"><span>الجريد المتاح في السوق مقابل حاجة وحدة واحدة</span><span className="num font-bold">{Math.round(cover * 100)}٪</span></div>
          <div className="h-1.5 rounded bg-line mt-1"><div className="h-full rounded bg-olive" style={{ width: `${cover * 100}%` }} /></div>
        </div>
        <div className="mt-auto pt-4 grid grid-cols-2 gap-2">
          <Link to={`/company/products/${p.id}`} className="btn btn-primary btn-sm col-span-2"><Box size={15} />النموذج 3D والمواصفات<ArrowLeft size={14} /></Link>
          {p.available3D && <Link to={`/ar/${p.id}`} className="btn btn-gold btn-sm"><ScanLine size={15} />اعرض التصميم في موقعي</Link>}
          {pdf && <a href={pdf.path} download className="btn btn-ghost btn-sm"><FileDown size={15} />ملف PDF</a>}
        </div>
      </div>
    </article>
  );
}

export default function Products() {
  const { derived } = useApp();
  const midribs = derived.listings.filter((l) => l.material === 'midribs').reduce((s, l) => s + l.remaining, 0);
  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة الشركة المصنّعة" title="مكتبة 3D وCAD الهندسية"
        subtitle="عارض تفاعلي (Three.js) للنماذج الأربعة: مظلتان معماريتان وطاولة وكرسي تراثيان من الجريد والسعف — مع ملفات CAD وجداول المواد BOM للتحميل." />
      <ModelLibrary mode="manufacturer" initial="P03" manufacturer={derived.manufacturerName} />
      <h2 className="text-lg font-extrabold text-olive mt-8 mb-3">بطاقات المنتجات والمواصفات</h2>
      <div className="grid md:grid-cols-2 gap-5">{PRODUCTS.map((p) => <ProductCard key={p.code} p={p} midribsKg={midribs} />)}</div>
      <WorkflowStrip className="mt-6" />
      <div className="flex flex-wrap gap-2 mt-4"><Tone tone="muted">تصاميم مفاهيمية — تحتاج اعتمادًا إنشائيًا واختبارات حريق قبل التصنيع</Tone></div>
      <Notice className="mt-4">الصور مُصيَّرة من النماذج ثلاثية الأبعاد (Blender Cycles) وليست صورًا فوتوغرافية لمنتج منفّذ. الكميات والتكاليف تقديرية من جداول الكميات.</Notice>
    </div>
  );
}
