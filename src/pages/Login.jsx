import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link, Navigate } from 'react-router';
import { Sprout, Factory, MapPinned, Loader2, ShieldCheck, FlaskConical, ArrowRight, CircleAlert, IdCard, Smartphone, FileBadge } from 'lucide-react';
import MadarLogo from '../components/MadarLogo';
import { Modal } from '../components/ui';
import Toasts from '../components/Toasts';
import { PORTALS } from '../components/Layout';
import { FARM_CREDIT } from './Landing';
import { useApp } from '../state/AppState';
import { DEMO_CREDENTIALS } from '../data/demo';
import { authProvider, validateNationalId, validateMobile, validateCR, normalizeDigits } from '../lib/auth';

function Field({ id, label, icon: Icon, value, onChange, error, hint }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <Icon size={17} className="absolute top-1/2 -translate-y-1/2 right-3 text-muted" />
        <input id={id} inputMode="numeric" autoComplete="off" dir="ltr" className={`input num pr-10 text-left tracking-wider ${error ? '!border-red-400' : ''}`}
          value={value} onChange={(e) => onChange(normalizeDigits(e.target.value).slice(0, 10))} aria-invalid={Boolean(error)} aria-describedby={`${id}-h`} />
      </div>
      <p id={`${id}-h`} className={`text-xs mt-1 ${error ? 'text-red-700' : 'text-muted'}`}>{error || hint}</p>
    </div>
  );
}

function PortalCard({ kind, onVerified }) {
  const isFarmer = kind === 'farmer';
  const c = DEMO_CREDENTIALS[kind];
  const [a, setA] = useState(isFarmer ? c.nationalId : c.cr);
  const [m, setM] = useState(c.mobile);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setFail('');
    const e1 = isFarmer ? validateNationalId(a) : validateCR(a);
    const e2 = validateMobile(m);
    setErrs({ a: e1, m: e2 });
    if (e1 || e2) return;
    setBusy(true);
    const r = isFarmer ? await authProvider.verifyFarmer({ nationalId: a, mobile: m })
      : kind === 'client' ? await authProvider.verifyClient({ cr: a, mobile: m })
        : await authProvider.verifyCompany({ cr: a, mobile: m });
    setBusy(false);
    if (!r.ok) { setFail('البيانات غير مطابقة لبيانات الدخول التجريبية الموضحة أدناه.'); return; }
    onVerified(kind, r, a);
  };

  const Icon = { farmer: Sprout, company: Factory, client: MapPinned }[kind];
  const SUB = {
    farmer: 'لملاك المزارع والمزارعين وموردي مخلفات النخيل.',
    company: 'للورش والمصانع التي تحوّل المخلفات إلى منتجات.',
    client: 'للمنتجعات والمقاهي والجهات السياحية التي تطلب المنتجات.',
  };
  const BTN = { farmer: 'الدخول إلى بوابة المزارع', company: 'الدخول إلى بوابة الشركة المصنّعة', client: 'الدخول إلى بوابة العميل' };
  return (
    <section id={`portal-${kind}`} className="card rounded-3xl p-5 sm:p-7 flex flex-col" aria-labelledby={`h-${kind}`}>
      <div className="flex items-start gap-3">
        <span className="w-12 h-12 rounded-2xl border border-gold text-gold bg-white grid place-items-center shrink-0"><Icon size={24} strokeWidth={1.6} /></span>
        <div className="min-w-0">
          <h2 id={`h-${kind}`} className="text-xl font-extrabold text-olive">{PORTALS[kind].label}</h2>
          <p className="text-sm text-muted">{SUB[kind]}</p>
        </div>
      </div>
      <div className="mt-4 rounded-xl bg-sand-soft border border-line px-3 py-2 text-xs text-[#6e5129] flex gap-2">
        <FlaskConical size={14} className="shrink-0 mt-0.5 text-gold" />
        {isFarmer
          ? 'دخول تجريبي مستوحى من أسلوب التحقق بالهوية الرقمية. لا يتصل بالنفاذ الوطني الموحد أو أبشر، ولا يتحقق من أي قاعدة بيانات حكومية.'
          : 'دخول تجريبي مستوحى من أسلوب التحقق بالسجل التجاري. لا يتصل بوزارة التجارة ولا يتحقق من السجل عبر أي واجهة رسمية.'}
      </div>
      <form onSubmit={submit} className="mt-4 space-y-3 flex-1 flex flex-col" noValidate>
        {isFarmer
          ? <Field id={`${kind}-a`} label="رقم الهوية الوطنية" icon={IdCard} value={a} onChange={setA} error={errs.a} hint="10 أرقام" />
          : <Field id={`${kind}-a`} label="رقم السجل التجاري" icon={FileBadge} value={a} onChange={setA} error={errs.a} hint="10 أرقام" />}
        <Field id={`${kind}-m`} label={isFarmer ? 'رقم الجوال' : 'رقم جوال المفوّض'} icon={Smartphone} value={m} onChange={setM} error={errs.m} hint="05XXXXXXXX" />
        {fail && <div role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl p-2.5 flex gap-2"><CircleAlert size={16} className="shrink-0 mt-0.5" />{fail}</div>}
        <div className="mt-auto pt-2">
          <button type="submit" className="btn btn-primary w-full" disabled={busy}>
            {busy ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
            {BTN[kind]}
          </button>
          <p className="text-[11px] text-muted mt-2 text-center">
            بيانات العرض التجريبي: <span className="ltr num">{isFarmer ? c.nationalId : c.cr}</span> · <span className="ltr num">{c.mobile}</span> (أرقام خيالية)
          </p>
        </div>
      </form>
    </section>
  );
}

const COPY = {
  farmer: { eyebrow: 'بوابة المزارع', title: 'مخلفات مزرعتك، بداية أثر جديد.' },
  company: { eyebrow: 'بوابة الشركة المصنّعة', title: 'حوّل الجريد والسعف إلى منتجات تُرى.' },
  client: { eyebrow: 'بوابة العميل / الجهة السياحية', title: 'أثاث ومظلات تراثية لمنشأتك في المدينة.' },
};
const V = '/img/landing/v3-';
const VISUAL = {
  farmer: { src: `${V}farm-wide-1200.webp`, set: `${V}farm-wide-1200.webp 1200w, ${V}farm-wide-2000.webp 2000w` },
  company: { src: `${V}p02-dining-wide-1280.webp`, set: `${V}p02-dining-wide-1280.webp 1280w, ${V}p02-dining-wide-1920.webp 1920w` },
  client: { src: '/img/products/p03-heritage-tourist-table-dining.jpg', set: '/img/products/p03-heritage-tourist-table-dining.jpg 1600w' },
};
const CREDIT = {
  company: 'مظلة شجرة الجريد P02 — تصميم مدار الأثر (إظهار ثلاثي الأبعاد).',
  client: 'طاولة الواحة P03 وكراسي الاستراحة P04 تحت مظلة النخلة P02 — تصميم مدار الأثر (إظهار ثلاثي الأبعاد).',
};

export default function Login() {
  const { role } = useParams();
  const nav = useNavigate();
  const { actions, derived } = useApp();
  const [verify, setVerify] = useState(null);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [role]);
  if (!['farmer', 'company', 'client'].includes(role)) return <Navigate to="/" replace />;

  const C = COPY[role];
  const visual = VISUAL[role];
  const onVerified = (kind, r, ident) => setVerify({ kind, r, ident });
  const proceed = () => {
    const { kind } = verify;
    actions.login(kind);
    const hasProfile = { farmer: derived.farmerProfile, company: derived.companyProfile, client: derived.clientProfile }[kind];
    setVerify(null);
    nav(hasProfile ? `/${kind}` : `/${kind}/setup`);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <div className="flex-1 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <main className="order-2 lg:order-1 flex flex-col px-4 sm:px-8 lg:px-14 py-6 lg:py-8">
          <div className="flex items-center justify-between gap-3">
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-olive hover:text-olive-deep min-h-11" data-testid="back-to-roles">
              <ArrowRight size={17} />العودة للرئيسية
            </Link>
            <Link to="/" aria-label="مدار الأثر — الصفحة الرئيسية" className="hidden lg:inline"><MadarLogo variant="compact" height={34} /></Link>
          </div>
          <div className="flex-1 flex flex-col justify-center w-full max-w-lg mx-auto py-6 lg:py-10">
            <p className="text-gold font-semibold text-sm">{C.eyebrow}</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-olive leading-snug mb-5">{C.title}</h1>
            <PortalCard key={role} kind={role} onVerified={onVerified} />
          </div>
          <p className="text-[11px] text-muted text-center flex items-center justify-center gap-1.5">
            <FlaskConical size={12} className="text-gold" />نسخة عرض تجريبية — البيانات محفوظة في هذا المتصفح فقط. <Link to="/status" className="underline">الحدود</Link>
          </p>
        </main>

        <aside className="order-1 lg:order-2 p-3 sm:p-4 lg:p-6 lg:pr-0" aria-label={C.eyebrow}>
          <div className="relative h-[170px] sm:h-[220px] lg:h-full rounded-3xl overflow-hidden border border-gold bg-sand-soft">
            <img src={visual.src} srcSet={visual.set} sizes="(min-width:1024px) 45vw, 100vw" alt="" className="absolute inset-0 w-full h-full object-cover login-visual" width="1200" height="675" />
            <div className="absolute inset-x-0 bottom-0 p-3 lg:p-4 bg-gradient-to-t from-white/95 via-white/80 to-transparent">
              <p className="text-[10px] lg:text-[11px] text-muted leading-relaxed">
                {role === 'farmer'
                  ? <>صورة مزرعة نخيل في منطقة المدينة المنورة: <a href={FARM_CREDIT.source} target="_blank" rel="noopener noreferrer" className="underline">{FARM_CREDIT.author}</a> — <a href={FARM_CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline ltr whitespace-nowrap">{FARM_CREDIT.license}</a>، بعد قصّ وتصحيح لوني.</>
                  : CREDIT[role]}
              </p>
            </div>
          </div>
        </aside>
      </div>
      <Modal open={Boolean(verify)} onClose={() => setVerify(null)} title={verify?.kind === 'farmer' ? 'تأكيد الهوية — محاكاة' : 'التحقق من السجل التجاري — محاكاة'}>
        {verify && (
          <div className="space-y-4 text-sm">
            {verify.kind === 'farmer' ? (
              <>
                <p>في خدمة حقيقية مرتبطة رسميًا يُطلب منك اختيار رقم التحقق في تطبيق الهوية الرقمية. هذه <b>محاكاة</b> فقط ولم يُرسل أي طلب لأي جهة.</p>
                <div className="text-center">
                  <div className="text-muted text-xs mb-1">رقم التحقق (تجريبي)</div>
                  <div className="inline-grid place-items-center w-20 h-20 rounded-2xl bg-olive text-white text-4xl font-extrabold num" data-testid="verify-code">{verify.r.code}</div>
                </div>
              </>
            ) : (
              <>
                <p>نتيجة تحقق <b>تجريبية</b> — لم يتم الاستعلام من وزارة التجارة أو أي واجهة رسمية.</p>
                <dl className="card-soft p-3 grid grid-cols-2 gap-y-1.5">
                  <dt className="text-muted">رقم السجل</dt><dd className="font-bold ltr num text-start">{verify.ident}</dd>
                  <dt className="text-muted">حالة السجل</dt><dd className="font-bold">{verify.r.crStatus}</dd>
                </dl>
              </>
            )}
            <button className="btn btn-primary w-full" onClick={proceed} data-testid="verify-continue"><ShieldCheck size={18} />متابعة الدخول (محاكاة)</button>
          </div>
        )}
      </Modal>
      <Toasts />
    </div>
  );
}
