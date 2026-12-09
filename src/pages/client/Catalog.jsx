import { useState } from 'react';
import { Link } from 'react-router';
import { Ruler, Clock, Factory, ShoppingBag, Box } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { PRODUCTS, formatDims, unitPrice, fmtSAR, leadTime } from '../../data/catalog';
import { PageHeader, Pill, Notice } from '../../components/ui';
import ModelLibrary from '../../components/ModelLibrary';

const CATS = [['all', 'الكل'], ['furniture', 'أثاث سياحي تراثي'], ['shade', 'مظلات منحوتة']];

export function CatalogCard({ p, manufacturer }) {
  return (
    <article className="card overflow-hidden flex flex-col" data-testid="catalog-card" data-product={p.code}>
      <Link to={`/client/catalog/${p.id}`} className="aspect-[4/3] bg-sand-soft relative block overflow-hidden group">
        {(p.images.studio || p.image) && <img src={p.images.studio || p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />}
        <span className="absolute top-3 right-3 chip bg-white/95 border border-line text-[11px]">{p.categoryAr}</span>
        {p.available3D && <span className="absolute top-3 left-3 chip bg-olive text-white text-[11px]"><Box size={12} />3D</span>}
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-extrabold text-olive leading-snug"><Link to={`/client/catalog/${p.id}`}>{p.name}</Link></h3>
        <p className="text-xs text-muted mt-1 line-clamp-2">{p.tagline}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-xs mt-3">
          <dt className="text-muted flex items-center gap-1"><Ruler size={12} />الأبعاد</dt><dd className="font-bold num">{formatDims(p.dims)}</dd>
          <dt className="text-muted flex items-center gap-1"><Clock size={12} />التنفيذ</dt><dd className="font-bold">{leadTime(p)}</dd>
          <dt className="text-muted flex items-center gap-1"><Factory size={12} />المصنع</dt><dd className="font-bold truncate">{manufacturer}</dd>
        </dl>
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div><div className="text-[11px] text-muted">السعر التقديري / وحدة</div><div className="font-extrabold text-olive num">{fmtSAR(unitPrice(p))}</div></div>
          <Link to={`/client/catalog/${p.id}`} className="btn btn-primary btn-sm" data-testid="catalog-open"><ShoppingBag size={15} />اطلب</Link>
        </div>
      </div>
    </article>
  );
}

export default function Catalog() {
  const { derived } = useApp();
  const [cat, setCat] = useState('all');
  const list = PRODUCTS.filter((p) => cat === 'all' || p.category === cat);
  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة العميل / الجهة السياحية" title="كتالوج المنتجات"
        subtitle="منتجات تراثية من جريد وسعف نخيل المدينة المنورة — قلّب النموذج ثلاثي الأبعاد، واطّلع على الأبعاد والسعر ومدة التنفيذ." />
      <ModelLibrary mode="client" initial="P03" manufacturer={derived.manufacturerName} height={420}
        footer={(p) => <Link to={`/client/catalog/${p.id}`} className="btn btn-primary w-full" data-testid="library-order"><ShoppingBag size={17} />تخصيص الطلب</Link>} />
      <div className="flex flex-wrap gap-2 mt-8 mb-4" role="group" aria-label="تصفية حسب الفئة">
        {CATS.map(([k, v]) => <Pill key={k} active={cat === k} onClick={() => setCat(k)}>{v}</Pill>)}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{list.map((p) => <CatalogCard key={p.code} p={p} manufacturer={derived.manufacturerName} />)}</div>
      <Notice className="mt-6">الصور مُصيَّرة من النماذج ثلاثية الأبعاد وليست صورًا لمنتج منفّذ. الأسعار تقديرية من جداول الكميات (غير شاملة الضريبة والنقل) وليست عرض سعر ملزمًا.</Notice>
    </div>
  );
}
