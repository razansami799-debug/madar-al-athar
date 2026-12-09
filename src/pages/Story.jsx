import { useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router';
import { useApp } from '../state/AppState';
import { Sprout, Scale, Hammer, MapPin, ScanLine, ShieldCheck, Leaf } from 'lucide-react';
import { decodeStory } from '../lib/story';
import { productById, WASTE_MATERIALS, fmtKg, formatDims } from '../data/catalog';
import { impactOf } from '../lib/recommend';
import { fmtDate } from '../lib/files';
import ModelStage from '../components/ModelStage';
import { DemoBadge, Empty, Notice } from '../components/ui';

export default function Story() {
  const { id } = useParams();
  const loc = useLocation();
  const { actions } = useApp();
  const s = decodeStory(id, loc.search);
  const p = s && productById(s.product);
  // Count a QR scan once per browser session per story (demo counter, this browser only).
  useEffect(() => {
    if (!s) return;
    const k = `madar-al-athar:scan:${s.id || id}`;
    try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { /* private mode */ }
    actions.qrScanned();
  }, [s?.id, id, actions]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!s || !p) return <div className="max-w-3xl mx-auto px-4 py-10"><Empty title="تعذّر قراءة القصة" text="الرابط غير مكتمل أو تالف. جرّب مسح الرمز مرة أخرى." action={<Link to="/" className="btn btn-primary">مدار الأثر</Link>} /></div>;
  const m = WASTE_MATERIALS[s.material];
  const imp = impactOf(s.kg || 0);
  const steps = [
    { i: Sprout, t: 'من نخيل المنطقة', d: `${m?.ar || 'مخلفات نخيل'} من مزارع ${s.region}${s.farm ? ` (${s.farm})` : ''}.` },
    { i: Scale, t: s.verified ? 'توريد موثّق بالوزن' : 'المواد', d: s.verified ? `${fmtKg(s.kg)} استُلمت ووُزنت قبل التصنيع.` : 'لم تُربط هذه القطعة بتوريد موثّق.' },
    { i: Hammer, t: 'معالجة وتصنيع', d: m?.process || 'فرز ومعالجة وتجفيف ثم تصنيع.' },
    { i: MapPin, t: 'التركيب', d: `${s.site} — ${s.date ? fmtDate(s.date) : ''}` },
  ];
  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-6">
      {s.demo && <div className="mb-3"><DemoBadge>قصة تجريبية — موقع وجهة خيالية</DemoBadge></div>}
      <div className="rounded-3xl overflow-hidden relative">
        {p.image && <img src={p.image} alt={p.name} className="w-full aspect-[16/9] object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-olive-deep/85 via-olive-deep/20 to-transparent" />
        <div className="absolute bottom-0 p-5 text-white">
          <div className="text-sm text-[#E9C98F] font-bold" data-testid="story-tagline">من حصادٍ مضى، إلى أثرٍ يُرى.</div>
          <div className="text-sm text-white/85">{s.region}</div>
          <h1 className="text-2xl lg:text-4xl font-extrabold">{p.name}… من مخلفات النخيل إلى تجربة سياحية</h1>
        </div>
      </div>
      {s.verified && (
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="card p-4 text-center"><div className="text-muted text-sm">مخلفات نخيل أُعيد توظيفها</div><div className="text-3xl font-extrabold text-olive num">{fmtKg(s.kg)}</div></div>
          <div className="card p-4 text-center"><div className="text-muted text-sm">تعادل تقديريًا مخلفات</div><div className="text-3xl font-extrabold text-olive num">{imp.palmsEquivalent.toFixed(0)} <span className="text-base">نخلة/سنة</span></div></div>
        </div>
      )}
      <section className="mt-6">
        <h2 className="font-bold text-xl text-olive-deep mb-3">رحلة المادة</h2>
        <ol className="relative border-s-2 border-gold/40 ms-3 space-y-5">
          {steps.map(({ i: I, t, d }) => (
            <li key={t} className="ps-6 relative">
              <span className="absolute -start-[17px] top-0 w-8 h-8 rounded-full bg-gold text-white grid place-items-center"><I size={16} /></span>
              <div className="font-bold">{t}</div><div className="text-sm text-muted">{d}</div>
            </li>
          ))}
        </ol>
      </section>
      {p.available3D && (
        <section className="mt-6">
          <div className="flex items-center justify-between mb-2"><h2 className="font-bold text-xl text-olive-deep">استكشف المنتج</h2><span className="text-xs text-muted num">{formatDims(p.dims)}</span></div>
          <ModelStage product={p} height={380} showMaterials />
          <Link to={`/ar/${p.id}`} className="btn btn-gold w-full mt-3"><ScanLine size={18} />اعرض في موقعي</Link>
        </section>
      )}
      <section className="card p-4 mt-6"><h2 className="font-bold mb-1 flex items-center gap-2"><Leaf size={17} className="text-olive" />عن المنتج</h2><p className="text-sm leading-7">{p.description}</p></section>
      <Notice tone="ok" className="mt-4"><ShieldCheck size={14} className="inline" /> لا تعرض هذه الصفحة أي بيانات شخصية للمزارعين. {s.ref && <span className="ltr">Ref: {s.ref}</span>}</Notice>
      <p className="text-xs text-muted mt-3">{imp.note}</p>
      <div className="text-center mt-6"><Link to="/" className="text-sm text-olive underline">تعرّف على مدار الأثر</Link></div>
    </div>
  );
}
