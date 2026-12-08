import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router';
import { Box, ScanLine, Ruler, Clock, Calculator, ArrowLeft, Info } from 'lucide-react';
import { useApp } from '../state/AppState';
import { WASTE_MATERIALS, QUALITIES, formatDims, fmtKg } from '../data/catalog';
import { recommend, RULES_TEXT, estimatePoints } from '../lib/recommend';
import { PageHeader, Tone, Modal, Notice, Pill, Empty } from '../components/ui';
import ModelStage from '../components/ModelStage';

export function RecommendationCard({ r, onPreview, quantity }) {
  const p = r.product;
  return (
    <article className="card overflow-hidden flex flex-col">
      <div className="aspect-[16/10] bg-sand-soft relative">
        {p.image && <img src={p.image} alt={p.name} className="w-full h-full object-cover" loading="lazy" />}
        <span className="absolute top-3 right-3 chip bg-white/95 border border-line text-olive text-base num">التوافق {r.score}/100</span>
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <div className="text-xs font-bold text-gold">{p.categoryAr}</div>
        <h3 className="font-bold text-lg text-olive-deep">{p.name}</h3>
        <div className="mt-2"><Tone tone={r.status.tone}>{r.status.ar}</Tone></div>
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
          <dt className="text-muted flex items-center gap-1"><Ruler size={13} />الأبعاد</dt><dd className="font-bold num">{formatDims(p.dims)}</dd>
          <dt className="text-muted flex items-center gap-1"><Clock size={13} />مدة الإنتاج</dt><dd className="font-bold">{p.weeks[0]}–{p.weeks[1]} أسابيع (تقدير)</dd>
          <dt className="text-muted">المطلوب من مادتك</dt><dd className="font-bold num">{r.used ? fmtKg(r.requiredKg) : '—'} / وحدة</dd>
          <dt className="text-muted">المتاح لديك</dt><dd className="font-bold num">{fmtKg(quantity)}</dd>
          {r.used && <><dt className="text-muted">وحدات ممكنة</dt><dd className="font-bold num">{r.units.toLocaleString('ar-SA-u-nu-latn')}</dd></>}
        </dl>
        {r.otherNeeds.length > 0 && (
          <div className="mt-3 text-xs text-muted">
            <div className="font-bold text-ink mb-1">مواد نخيلية أخرى للوحدة الواحدة:</div>
            {r.otherNeeds.map((o) => <span key={o.key} className="inline-block me-2">{o.ar}: <span className="num">{fmtKg(o.kg)}</span>{!o.fromFarm && ' (من مصادر أخرى)'}</span>)}
          </div>
        )}
        <details className="mt-3 text-xs">
          <summary className="cursor-pointer font-bold text-olive flex items-center gap-1"><Calculator size={13} />طريقة حساب الدرجة</summary>
          <div className="mt-2 p-2 rounded-xl bg-sand-soft border border-line num leading-6">
            40 × التغطية ({r.coverage.toFixed(2)}) + 30 × الصلة ({r.relevance}) + 30 × الجودة ({r.qualityFactor}) = <b>{r.score}</b>
          </div>
        </details>
        <div className="mt-auto pt-4 grid grid-cols-2 gap-2">
          <button className="btn btn-ghost btn-sm" onClick={() => onPreview(p)}><Box size={15} />معاينة 3D</button>
          <Link className="btn btn-primary btn-sm" to={`/products/${p.id}`}>اختيار المنتج<ArrowLeft size={15} /></Link>
        </div>
      </div>
    </article>
  );
}

export default function Recommendations() {
  const { recordId } = useParams();
  const { state } = useApp();
  const record = state.records.find((r) => r.id === recordId);
  const [material, setMaterial] = useState(record?.material || 'fronds');
  const [quantity, setQuantity] = useState(record?.quantity || 250);
  const [quality, setQuality] = useState(record?.quality || 'excellent');
  const [preview, setPreview] = useState(null);
  const recs = useMemo(() => recommend({ material, quantity, quality }), [material, quantity, quality]);
  if (!record) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty title="السجل غير موجود" text="ربما حُذف أو أن الرابط غير صحيح." action={<Link className="btn btn-primary" to="/farmer/waste">مخلفاتي</Link>} /></div>;
  const changed = material !== record.material || Number(quantity) !== record.quantity || quality !== record.quality;
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="محرك التوصيات" title="ماذا يمكن أن تصبح مخلفاتك؟" subtitle="ثلاثة منتجات مقيّمة بقواعد حسابية شفافة من جداول الكميات الفعلية للنماذج ثلاثية الأبعاد." />
      <div className="card p-4 mb-6">
        <div className="flex flex-wrap items-center gap-2 text-sm"><Info size={15} className="text-gold" /><b>جرّب تغيير المدخلات</b><span className="text-muted">— تتحدث التوصيات والمتطلبات والنقاط فورًا (لا يغيّر السجل المحفوظ).</span></div>
        <div className="grid md:grid-cols-3 gap-4 mt-3">
          <div><div className="label">المادة</div><div className="flex flex-wrap gap-1.5">{Object.values(WASTE_MATERIALS).map((m) => <Pill key={m.id} active={material === m.id} onClick={() => setMaterial(m.id)}>{m.ar}</Pill>)}</div></div>
          <div><label className="label" htmlFor="rq">الكمية (كجم)</label><input id="rq" type="number" min="10" className="input num" value={quantity} onChange={(e) => setQuantity(Math.max(0, Number(e.target.value)))} /></div>
          <div><div className="label">الجودة</div><div className="flex flex-wrap gap-1.5">{Object.values(QUALITIES).map((q) => <Pill key={q.id} active={quality === q.id} onClick={() => setQuality(q.id)}>{q.ar}</Pill>)}</div></div>
        </div>
        <div className="mt-3 text-sm">النقاط التقديرية: <b className="num">{estimatePoints(material, quantity, quality).toLocaleString('ar-SA-u-nu-latn')}</b> نقطة {changed && <span className="text-gold">(مدخلات معدّلة للتجربة)</span>}</div>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {recs.map((r) => <RecommendationCard key={r.product.code} r={r} onPreview={setPreview} quantity={quantity} />)}
      </div>
      <Notice className="mt-6" title="قواعد الحساب (للعرض التجريبي)">
        <ul className="list-disc ps-5 space-y-0.5">{RULES_TEXT.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="mt-1">الدرجة أداة تخطيط مبنية على هذه الأرقام الثلاثة فقط، وليست نسبة توافق علمية أو مقيسة.</div>
      </Notice>
      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.name || ''} wide>
        {preview && <><ModelStage product={preview} height={420} showMaterials={false} /><Link to={`/ar/${preview.id}`} className="btn btn-gold w-full mt-3"><ScanLine size={18} />اعرض في موقعي</Link></>}
      </Modal>
    </div>
  );
}
