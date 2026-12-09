import { useState } from 'react';
import { Box, FileDown, FileCode2, Table2, Ruler, Clock, BadgeDollarSign } from 'lucide-react';
import ModelStage from './ModelStage';
import { PRODUCTS, formatDims, fmtBytes, leadTime, unitPrice, fmtSAR } from '../data/catalog';

const KIND = {
  dxf: { icon: FileCode2, ar: 'رسومات CAD (DXF)' },
  csv: { icon: Table2, ar: 'جدول CSV' },
  pdf: { icon: FileDown, ar: 'ملف PDF' },
  glb: { icon: Box, ar: 'نموذج GLB' },
  usdz: { icon: Box, ar: 'نموذج USDZ' },
};
const FILE_AR = {
  'Technical drawings DXF (CAD, mm)': 'الرسومات الفنية CAD بصيغة DXF (مم)',
  'Model bill of materials (CSV, from 3D model)': 'جدول المواد BOM من النموذج 3D',
  'BOQ & cost estimate (CSV)': 'جدول الكميات والتكلفة BOQ',
  'Product specification & manufacturing PDF (11 sections)': 'مواصفات المنتج ودليل التصنيع PDF',
  '3D model GLB (web / AR)': 'النموذج ثلاثي الأبعاد GLB',
  '3D model USDZ (iOS AR Quick Look)': 'النموذج USDZ للآيفون',
};

/** Thumbnail switcher for the 3D products (role="tablist"). */
export function ModelSwitcher({ products = PRODUCTS, active, onChange, className = '' }) {
  return (
    <div className={`grid grid-cols-4 gap-2 ${className}`} role="tablist" aria-label="اختر النموذج">
      {products.map((p) => {
        const on = p.code === active;
        return (
          <button key={p.code} type="button" role="tab" aria-selected={on} onClick={() => onChange(p.code)} data-testid={`model-tab-${p.code}`}
            className={`group relative rounded-2xl overflow-hidden border text-start transition ${on ? 'border-olive ring-2 ring-olive/25 bg-white' : 'border-line bg-white/70 hover:border-gold'}`}>
            <span className="block aspect-[4/3] bg-sand-soft overflow-hidden">
              {(p.images.studio || p.image) && <img src={p.images.studio || p.image} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
            </span>
            <span className="block px-2 py-1.5">
              <span className="block text-[10px] text-gold font-bold ltr text-start">{p.code}</span>
              <span className="block text-[11px] sm:text-xs font-bold text-olive leading-tight line-clamp-2">{p.name}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Interactive Three.js-based viewer (model-viewer) with all products switchable.
 * mode 'manufacturer' shows CAD / BOM downloads; 'client' shows price & lead time.
 */
export default function ModelLibrary({ mode = 'manufacturer', initial = 'P03', manufacturer, height = 460, footer }) {
  const [code, setCode] = useState(initial);
  const p = PRODUCTS.find((x) => x.code === code) || PRODUCTS[0];
  const files = (p.files || []).filter((f) => ['dxf', 'csv', 'pdf'].includes(f.kind));
  return (
    <section className="card p-3 sm:p-4" data-testid="model-library">
      <ModelSwitcher active={p.code} onChange={setCode} />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-4 mt-4">
        <ModelStage key={p.code} product={p} height={height} showMaterials={false} />
        <div className="flex flex-col">
          <div className="text-xs text-gold font-bold">{p.categoryAr} · <span className="ltr">{p.code}</span></div>
          <h3 className="text-lg font-extrabold text-olive mt-0.5">{p.name}</h3>
          <p className="text-sm text-muted mt-1">{p.tagline}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm mt-3">
            <dt className="text-muted flex items-center gap-1"><Ruler size={14} />الأبعاد</dt><dd className="font-bold num">{formatDims(p.dims)}</dd>
            <dt className="text-muted flex items-center gap-1"><Clock size={14} />مدة التنفيذ</dt><dd className="font-bold">{leadTime(p)}</dd>
            {mode === 'client' && <><dt className="text-muted flex items-center gap-1"><BadgeDollarSign size={14} />السعر التقديري</dt><dd className="font-bold num">{fmtSAR(unitPrice(p))} / وحدة</dd></>}
            {manufacturer && <><dt className="text-muted">المصنع</dt><dd className="font-bold">{manufacturer}</dd></>}
          </dl>
          {mode === 'manufacturer' && (
            <div className="mt-4">
              <div className="text-sm font-bold text-olive mb-2">ملفات CAD وBOM</div>
              <ul className="space-y-1.5">
                {files.map((f) => {
                  const K = KIND[f.kind] || KIND.pdf;
                  return (
                    <li key={f.path}>
                      <a href={f.path} download className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm hover:border-gold" data-testid={`dl-${f.kind}`}>
                        <K.icon size={16} className="text-gold shrink-0" />
                        <span className="flex-1 min-w-0 truncate">{FILE_AR[f.label] || f.label}</span>
                        <span className="text-[11px] text-muted ltr num">{fmtBytes(f.bytes)}</span>
                      </a>
                    </li>
                  );
                })}
                {!files.length && <li className="text-sm text-muted">الملفات قيد الإعداد.</li>}
              </ul>
            </div>
          )}
          {footer && <div className="mt-auto pt-4">{footer(p)}</div>}
        </div>
      </div>
    </section>
  );
}
