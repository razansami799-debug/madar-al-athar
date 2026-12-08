import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Box, Ruler, Search, ScanLine } from 'lucide-react';
import { PRODUCTS, formatDims, fmtKg } from '../data/catalog';
import { PageHeader, Pill, Tone, Empty } from '../components/ui';

const CATS = [
  { id: 'all', ar: 'الكل' },
  { id: 'shade', ar: 'مظلات' },
  { id: 'rest', ar: 'محطات استراحة' },
  { id: 'seating', ar: 'جلسات وأثاث' },
  { id: 'screens', ar: 'سواتر وممرات' },
  { id: 'urban', ar: 'عناصر حضرية' },
];

export function ProductCard({ p }) {
  const totalPalm = Object.values(p.palm || {}).reduce((s, v) => s + v, 0);
  return (
    <article className="card overflow-hidden flex flex-col group">
      <Link to={`/products/${p.id}`} className="aspect-[16/10] bg-sand-soft relative block overflow-hidden">
        {p.image ? <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
          : <div className="w-full h-full grid place-items-center text-muted text-sm">الصور قيد الإعداد</div>}
        <span className="absolute top-3 right-3 chip bg-white/95 border border-line ltr text-xs">{p.code}</span>
        {p.reconstruction && <span className="absolute top-3 left-3 chip bg-gold text-white text-xs">إعادة بناء من مرجع</span>}
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <div className="text-xs font-bold text-gold">{p.categoryAr}</div>
        <h3 className="font-bold text-lg text-olive-deep"><Link to={`/products/${p.id}`}>{p.name}</Link></h3>
        <p className="text-sm text-muted mt-1 line-clamp-2">{p.tagline}</p>
        <div className="flex flex-wrap gap-2 mt-3 text-xs">
          <span className="chip bg-sand-soft border border-line"><Ruler size={13} /><span className="num">{formatDims(p.dims)}</span></span>
          {totalPalm > 0 && <span className="chip bg-olive/8 border border-olive/15 text-olive">مواد نخيلية ≈ <span className="num">{fmtKg(totalPalm)}</span></span>}
          {p.available3D ? <Tone tone="olive"><Box size={13} />3D + AR</Tone> : <Tone tone="muted">النموذج قيد الإعداد</Tone>}
        </div>
        <div className="mt-auto pt-4 grid grid-cols-2 gap-2">
          <Link to={`/products/${p.id}`} className="btn btn-primary btn-sm">التفاصيل</Link>
          {p.available3D ? <Link to={`/ar/${p.id}`} className="btn btn-gold btn-sm"><ScanLine size={15} />اعرض في موقعي</Link>
            : <button disabled className="btn btn-ghost btn-sm opacity-50">AR غير متاح بعد</button>}
        </div>
      </div>
    </article>
  );
}

export default function Products() {
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [only3D, setOnly3D] = useState(false);
  const list = useMemo(() => PRODUCTS.filter((p) => (cat === 'all' || p.category === cat)
    && (!only3D || p.available3D)
    && (!q || `${p.name} ${p.nameEn} ${p.code} ${p.tagline}`.toLowerCase().includes(q.toLowerCase()))), [cat, q, only3D]);
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="كتالوج المنتجات" title="منتجات سياحية من مخلفات النخيل"
        subtitle="كل منتج مرتبط بنموذج ثلاثي الأبعاد حقيقي قابل للتدوير والعرض بالواقع المعزز، وجدول كميات مستخرج من النموذج نفسه. منتجات R إعادة بناء مفاهيمية من الملفات المرجعية المرفوعة." />
      <div className="card p-3 mb-6 flex flex-wrap items-center gap-2">
        {CATS.map((c) => <Pill key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{c.ar}</Pill>)}
        <label className="flex items-center gap-2 text-sm ms-2"><input type="checkbox" checked={only3D} onChange={(e) => setOnly3D(e.target.checked)} className="accent-olive" />بنماذج 3D فقط</label>
        <div className="relative ms-auto w-full sm:w-64">
          <Search size={16} className="absolute top-1/2 -translate-y-1/2 right-3 text-muted" />
          <input className="input pe-3 ps-3 pr-9" placeholder="ابحث عن منتج…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث" />
        </div>
      </div>
      {list.length === 0 ? <Empty title="لا توجد نتائج" text="غيّر عوامل التصفية." /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.map((p) => <ProductCard key={p.code} p={p} />)}</div>
      )}
    </div>
  );
}
