import { Link } from 'react-router';
import { PackageSearch, Scale, Layers, Send, FileSignature, Factory, Recycle, PencilRuler, Box, ClipboardList, MapPinned, ArrowLeft, Wallet, BadgeCheck, QrCode, MessagesSquare } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { Stat, Section, Empty, SimBadge } from '../../components/ui';
import { RequestBadge, ProjectBadge } from '../../components/status';
import { WASTE_MATERIALS, QUALITIES, fmtKg, fmtSAR } from '../../data/catalog';


export function WorkflowStrip({ className = '' }) {
  const steps = [
    { icon: Recycle, t: 'المخلفات المتاحة', to: '/company/market' },
    { icon: PencilRuler, t: 'تصميم المنتج', to: '/company/products' },
    { icon: Box, t: 'العرض ثلاثي الأبعاد', to: '/company/products' },
    { icon: ClipboardList, t: 'طلبات العملاء', to: '/company/projects' },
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
  // KPIs
  const receivedKg = R.filter((r) => r.status === 'completed').reduce((s2, r) => s2 + (r.receivedKg || 0), 0);
  const O = derived.orders;
  const confirmed = O.filter((o) => ['manufacturing', 'installed'].includes(o.status));
  // Simulated: 50% advance on confirmed orders in manufacturing, 100% on installed ones.
  const payments = confirmed.reduce((s2, o) => s2 + (o.status === 'installed' ? o.total : o.total * 0.5), 0);
  const qr = state.qr || { printed: 0, scans: 0 };
  const recentOrders = [...O].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <div className="mb-5">
        <div className="text-gold font-bold text-sm">بوابة الشركة المصنّعة</div>
        <h1 className="text-2xl lg:text-3xl font-extrabold text-olive" data-testid="company-welcome">{cp.orgName}</h1>
        <div className="text-sm text-muted">{cp.entityType} · {cp.city} · {cp.specialization}</div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6" data-testid="company-kpis">
        <Stat icon={Scale} label="إجمالي المخلفات المستلمة" value={fmtKg(receivedKg)} sub="من توريدات مكتملة بالوزن" />
        <Stat icon={Wallet} label="المدفوعات المتاحة" value={fmtSAR(payments)} sub={<SimBadge>محاكاة</SimBadge>} accent />
        <Stat icon={BadgeCheck} label="الطلبات المؤكدة" value={confirmed.length.toLocaleString('ar-SA-u-nu-latn')} sub={`من ${O.length} طلب عملاء`} />
        <Stat icon={QrCode} label="رموز QR مطبوعة / ممسوحة" value={<span className="num">{qr.printed} / {qr.scans}</span>} sub="عدّاد في هذا المتصفح" />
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

      <div className="grid lg:grid-cols-2 gap-4 mb-2">
        <Section title="أحدث طلبات العملاء" action={<Link to="/company/projects" className="text-sm text-olive font-bold">عرض الكل</Link>}>
          <div className="card divide-y divide-line">
            {recentOrders.map((o) => (
              <Link key={o.id} to="/company/projects" className="p-3 flex items-center gap-3 hover:bg-sand-soft text-sm">
                <img src={o.productObj?.images?.studio || o.productObj?.image} alt="" className="w-11 h-11 rounded-xl object-cover bg-sand-soft shrink-0" />
                <div className="flex-1 min-w-0"><div className="font-bold truncate">{o.productObj?.name} × <span className="num">{o.units}</span></div><div className="text-xs text-muted truncate">{o.clientName || '—'} · <span className="num">{fmtSAR(o.total)}</span></div></div>
                <ProjectBadge status={o.status} />
              </Link>
            ))}
            {!recentOrders.length && <div className="p-4 text-sm text-muted">لا توجد طلبات بعد.</div>}
          </div>
        </Section>
        <Section title="رسائل العملاء" action={<Link to="/company/inbox" className="text-sm text-olive font-bold">صندوق الوارد</Link>}>
          <div className="card divide-y divide-line">
            {derived.threads.slice(0, 4).map((t) => (
              <Link key={t.id} to={`/company/inbox?t=${t.id}`} className="p-3 flex items-center gap-3 hover:bg-sand-soft text-sm">
                <span className="w-10 h-10 rounded-xl border border-gold text-gold grid place-items-center shrink-0"><MessagesSquare size={18} /></span>
                <div className="flex-1 min-w-0"><div className="font-bold truncate">{t.clientName}</div><div className="text-xs text-muted truncate">{t.last?.text}</div></div>
                {t.unread.manufacturer > 0 && <span className="min-w-6 h-6 px-1.5 rounded-full bg-gold text-white text-xs font-bold grid place-items-center num">{t.unread.manufacturer}</span>}
              </Link>
            ))}
            {!derived.threads.length && <div className="p-4 text-sm text-muted">لا توجد رسائل.</div>}
          </div>
        </Section>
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
