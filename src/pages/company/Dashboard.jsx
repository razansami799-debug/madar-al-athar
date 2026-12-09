import { Link } from 'react-router';
import { PackageSearch, Scale, Layers, Send, FileSignature, Factory, Recycle, PencilRuler, Box, ClipboardList, MapPinned, ArrowLeft } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { Stat, Section, Empty } from '../../components/ui';
import { RequestBadge } from '../../components/status';
import { WASTE_MATERIALS, QUALITIES, fmtKg } from '../../data/catalog';

export function WorkflowStrip({ className = '' }) {
  const steps = [
    { icon: Recycle, t: 'المخلفات المتاحة', to: '/company/market' },
    { icon: PencilRuler, t: 'تصميم المنتج', to: '/company/products' },
    { icon: Box, t: 'العرض ثلاثي الأبعاد', to: '/company/products' },
    { icon: ClipboardList, t: 'طلب التصنيع', to: '/company/projects' },
    { icon: MapPinned, t: 'التطبيق السياحي', to: '/company/projects' },
  ];
  return (
    <ol className={`card p-3 grid grid-cols-5 gap-1 ${className}`} aria-label="مسار التحويل من المخلفات إلى منتج سياحي">
      {steps.map(({ icon: I, t, to }, i) => (
        <li key={t} className="relative">
          <Link to={to} className="flex flex-col items-center text-center gap-1 p-1.5 rounded-xl hover:bg-sand-soft">
            <span className="w-9 h-9 rounded-xl bg-olive/10 text-olive grid place-items-center"><I size={18} /></span>
            <span className="text-[11px] sm:text-xs font-bold leading-tight">{t}</span>
          </Link>
          {i < steps.length - 1 && <ArrowLeft size={14} className="hidden sm:block absolute top-4 -left-2 text-gold" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

export default function CompanyDashboard() {
  const { derived, state } = useApp();
  const cp = derived.companyProfile;
  const avail = derived.listings.filter((l) => l.remaining > 0);
  const totalKg = avail.reduce((s, l) => s + l.remaining, 0);
  const cats = new Set(avail.map((l) => l.material)).size;
  const R = derived.companyRequests;
  const open = R.filter((r) => ['pending', 'revision'].includes(r.status)).length;
  const agreements = R.filter((r) => ['accepted', 'delivered'].includes(r.status)).length;
  const done = state.projects.filter((p) => p.status === 'installed').length;
  const latest = [...avail].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);
  const action = R.filter((r) => ['revision', 'delivered'].includes(r.status));

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <div className="mb-5">
        <div className="text-gold font-bold text-sm">بوابة الجهات والشركات</div>
        <h1 className="text-2xl lg:text-3xl font-extrabold text-olive-deep" data-testid="company-welcome">{cp.orgName}</h1>
        <div className="text-sm text-muted">{cp.entityType} · {cp.city} · {cp.specialization}</div>
      </div>

      <section className="card !bg-olive !border-olive text-white p-5 lg:p-6 flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <span className="w-14 h-14 rounded-2xl bg-white/12 grid place-items-center shrink-0"><PackageSearch size={28} /></span>
        <div className="flex-1">
          <h2 className="text-xl font-extrabold">ابحث عن المخلفات الزراعية واطلب توريدها</h2>
          <p className="text-white/80 text-sm mt-0.5"><span className="num">{avail.length}</span> إدراج متاح بإجمالي <span className="num">{fmtKg(totalKg)}</span> من مزارع المدينة المنورة.</p>
        </div>
        <Link to="/company/market" className="btn bg-white text-olive hover:bg-sand"><PackageSearch size={18} />استعراض المخلفات المتاحة</Link>
      </section>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
        <Stat icon={Layers} label="إدراجات متاحة" value={avail.length.toLocaleString('ar-SA-u-nu-latn')} />
        <Stat icon={Scale} label="إجمالي المتاح" value={fmtKg(totalKg)} />
        <Stat icon={Recycle} label="فئات المخلفات" value={cats.toLocaleString('ar-SA-u-nu-latn')} />
        <Stat icon={Send} label="طلبات قيد الرد" value={open.toLocaleString('ar-SA-u-nu-latn')} />
        <Stat icon={FileSignature} label="اتفاقيات جارية" value={agreements.toLocaleString('ar-SA-u-nu-latn')} />
        <Stat icon={Factory} label="مشاريع منفّذة" value={done.toLocaleString('ar-SA-u-nu-latn')} />
      </div>

      {action.length > 0 && (
        <Section title="بحاجة إلى إجراء منكم">
          <div className="card divide-y divide-line">
            {action.map((r) => (
              <Link key={r.id} to="/company/requests" className="p-3 flex items-center gap-3 hover:bg-sand-soft text-sm">
                <div className="flex-1 min-w-0"><div className="font-bold truncate">{WASTE_MATERIALS[r.listing?.material]?.ar} · <span className="num">{fmtKg(r.kg)}</span></div><code className="ltr text-xs text-muted">{r.id}</code></div>
                <RequestBadge status={r.status} />
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Section title="أحدث المخلفات المتاحة" action={<Link to="/company/market" className="text-sm text-olive font-bold">عرض الكل</Link>}>
        {latest.length === 0 ? <Empty icon={PackageSearch} title="لا توجد إدراجات متاحة حاليًا" /> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {latest.map((l) => (
              <Link key={l.id} to="/company/market" className="card overflow-hidden hover:border-olive">
                <img src={l.image} alt="" className="w-full aspect-[16/10] object-cover bg-sand-soft" />
                <div className="p-3 text-sm"><div className="font-bold">{WASTE_MATERIALS[l.material]?.ar} — <span className="num">{fmtKg(l.remaining)}</span></div><div className="text-xs text-muted">{QUALITIES[l.quality]?.ar} · {l.place}</div></div>
              </Link>
            ))}
          </div>
        )}
      </Section>

      <Section title="من المخلفات إلى منتج سياحي">
        <WorkflowStrip />
      </Section>
    </div>
  );
}
