import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link, Navigate, useLocation } from 'react-router';
import { Tractor, Building2, Loader2, ShieldCheck, FlaskConical, ArrowLeft, ArrowRight, CircleAlert, IdCard, Smartphone, FileBadge, Repeat } from 'lucide-react';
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
    const r = isFarmer ? await authProvider.verifyFarmer({ nationalId: a, mobile: m }) : await authProvider.verifyCompany({ cr: a, mobile: m });
    setBusy(false);
    if (!r.ok) { setFail('البيانات غير مطابقة لبيانات الدخول التجريبية الموضحة أدناه.'); return; }
    onVerified(kind, r, a);
  };

  const Icon = isFarmer ? Tractor : Building2;
  return (
    <section id={`portal-${kind}`} className="card p-5 sm:p-7 flex flex-col shadow-[0_30px_80px_-40px_rgba(48,59,33,.45)]" aria-labelledby={`h-${kind}`}>
      <div className="flex items-start gap-3">
        <span className="w-12 h-12 rounded-2xl bg-olive text-white grid place-items-center shrink-0"><Icon size={24} /></span>
        <div className="min-w-0">
          <h2 id={`h-${kind}`} className="text-xl font-extrabold text-olive-deep">{PORTALS[kind].label}</h2>
          <p className="text-sm text-muted">{isFarmer ? 'لملاك المزارع والمزارعين والموردين الزراعيين.' : 'للمصانع والشركات والجهات الحكومية والمنشآت السياحية ومنشآت معالجة المخلفات.'}</p>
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
            {isFarmer ? 'الدخول إلى بوابة المزارعين' : 'الدخول إلى بوابة الجهات'}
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
  farmer: {
    eyebrow: 'بوابة المزارعين',
    title: 'مخلفات مزرعتك، بداية فرصة جديدة.',
    text: 'سجّل السعف والجريد والليف ومخلفات التقليم، وتابع طلبات التوريد ومكافآتك من مكانٍ واحد.',
  },
  company: {
    eyebrow: 'بوابة الجهات والشركات',
    title: 'اكتشف فرص التوريد وصناعة الأثر.',
    text: 'استكشف المواد المتاحة من مزارع المدينة، أرسل طلبات التوريد، واطّلع على تصاميم P01 وP02.',
  },
};

export default function Login() {
  const { role } = useParams();
  const nav = useNavigate();
  const loc = useLocation();
  const { actions, session, derived } = useApp();
  const [verify, setVerify] = useState(null);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [role]);
  if (role !== 'farmer' && role !== 'company') return <Navigate to="/#roles" replace />;

  const other = role === 'farmer' ? 'company' : 'farmer';
  const C = COPY[role];
  const V = '/img/landing/v3-';
  const visual = role === 'farmer'
    ? { portrait: `${V}farm-portrait-1000.webp 1000w, ${V}farm-portrait-1500.webp 1500w`, wide: `${V}farm-wide-1200.webp`, wideSet: `${V}farm-wide-1200.webp 1200w, ${V}farm-wide-2000.webp 2000w` }
    : { portrait: `${V}p02-dining-portrait-900.webp 900w`, wide: `${V}p02-dining-wide-1280.webp`, wideSet: `${V}p02-dining-wide-1280.webp 1280w, ${V}p02-dining-wide-1920.webp 1920w` };

  const onVerified = (kind, r, ident) => setVerify({ kind, r, ident });
  const proceed = () => {
    const { kind } = verify;
    actions.login(kind);
    const hasProfile = kind === 'farmer' ? derived.farmerProfile : derived.companyProfile;
    setVerify(null);
    nav(hasProfile ? `/${kind}` : `/${kind}/setup`);
  };

  return (
    <div className={`min-h-dvh flex flex-col bg-sand ${loc.state?.fromRoles ? 'login-enter' : ''}`}>
      <div className="flex-1 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* form side (first in RTL = right) */}
        <main className="order-2 lg:order-1 flex flex-col px-4 sm:px-8 lg:px-14 py-6 lg:py-8">
          <div className="flex items-center justify-between gap-3">
            <Link to="/#roles" className="inline-flex items-center gap-2 text-sm font-bold text-olive hover:text-olive-deep min-h-11" data-testid="back-to-roles">
              <ArrowRight size={17} />العودة لاختيار الدور
            </Link>
            <Link to="/" aria-label="مدار الأثر — الصفحة الرئيسية" className="hidden lg:inline"><MadarLogo variant="compact" height={34} /></Link>
          </div>
          <div className="flex-1 flex flex-col justify-center w-full max-w-lg mx-auto py-6 lg:py-10">
            <p className="text-gold font-semibold text-sm lg:hidden">{C.eyebrow}</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-olive-deep leading-snug lg:hidden mb-5">{C.title}</h1>
            <h1 className="hidden lg:block sr-only">{`تسجيل الدخول — ${PORTALS[role].label}`}</h1>
            {session && (
              <div className="card-soft p-3 mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>أنت مسجّل حاليًا في <b>{PORTALS[session.role].label}</b>.</span>
                <Link to={`/${session.role}`} className="btn btn-ghost btn-sm">متابعة<ArrowLeft size={15} /></Link>
              </div>
            )}
            <PortalCard key={role} kind={role} onVerified={onVerified} />
            <Link to={`/login/${other}`} className="mt-5 self-center inline-flex items-center gap-2 text-sm text-muted hover:text-olive min-h-11" data-testid="switch-role">
              <Repeat size={15} />لست {role === 'farmer' ? 'مزارعًا' : 'جهة أو شركة'}؟ انتقل إلى {PORTALS[other].label}
            </Link>
          </div>
          <p className="text-[11px] text-muted text-center flex items-center justify-center gap-1.5">
            <FlaskConical size={12} className="text-gold" />نسخة عرض تجريبية — البيانات محفوظة في هذا المتصفح فقط. <Link to="/status" className="underline">الحدود</Link>
          </p>
        </main>

        {/* visual side */}
        <aside className="order-1 lg:order-2 relative overflow-hidden bg-olive-deep text-ivory min-h-[190px] sm:min-h-[240px] lg:min-h-0 cine" aria-label={C.eyebrow}>
          <picture>
            <source media="(min-width: 1024px)" srcSet={visual.portrait} sizes="52vw" />
            <img src={visual.wide} srcSet={visual.wideSet} sizes="100vw" alt="" className="absolute inset-0 w-full h-full object-cover login-visual" width="1200" height="675" />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-t from-[#1f2614] via-[#263019]/70 to-[#263019]/20" />
          <div className="relative h-full flex flex-col justify-end p-5 sm:p-8 lg:p-14">
            <Link to="/" aria-label="مدار الأثر — الصفحة الرئيسية" className="lg:hidden absolute top-4 left-4"><MadarLogo variant="compact" onDark height={24} /></Link>
            <p className="eyebrow">{C.eyebrow}</p>
            <p className="hidden lg:block text-[clamp(2rem,3.2vw,3rem)] font-semibold leading-tight mt-3 max-w-[16ch]">{C.title}</p>
            <p className="hidden lg:block text-ivory/75 mt-4 max-w-md leading-relaxed font-light">{C.text}</p>
            <div className="hidden lg:block gold-rule w-32 mt-8" />
            <p className="mt-3 lg:mt-6 text-[10px] lg:text-[11px] text-ivory/60 leading-relaxed">
              {role === 'farmer'
                ? <>صورة مزرعة نخيل في منطقة المدينة المنورة: <a href={FARM_CREDIT.source} target="_blank" rel="noopener noreferrer" className="underline">{FARM_CREDIT.author}</a> — <a href={FARM_CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline ltr whitespace-nowrap">{FARM_CREDIT.license}</a>، بعد قصّ وتصحيح لوني.</>
                : <>مظلة شجرة الجريد P02 في جلسة ضيافة — تصميم مدار الأثر (إظهار معماري ثلاثي الأبعاد).</>}
            </p>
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
