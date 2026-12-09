import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router';
import { Tractor, Building2, Loader2, ShieldCheck, FlaskConical, ArrowLeft, CircleAlert, IdCard, Smartphone, FileBadge } from 'lucide-react';
import MadarLogo from '../components/MadarLogo';
import { Modal } from '../components/ui';
import Toasts from '../components/Toasts';
import { DemoFooter, PORTALS } from '../components/Layout';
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

function PortalCard({ kind, onVerified, highlight }) {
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
    <section id={`portal-${kind}`} className={`card p-5 lg:p-6 flex flex-col ${highlight ? 'ring-2 ring-gold/50' : ''}`} aria-labelledby={`h-${kind}`}>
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

export default function Gateway() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { actions, session, derived } = useApp();
  const [verify, setVerify] = useState(null);

  const onVerified = (kind, r, ident) => setVerify({ kind, r, ident });
  const proceed = () => {
    const { kind } = verify;
    actions.login(kind);
    const hasProfile = kind === 'farmer' ? derived.farmerProfile : derived.companyProfile;
    setVerify(null);
    nav(hasProfile ? `/${kind}` : `/${kind}/setup`);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-sand">
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 lg:px-6 py-8 lg:py-12">
        <div className="text-center">
          <MadarLogo variant="full" height={112} />
          <h1 className="text-2xl lg:text-4xl font-extrabold text-olive-deep mt-4">مرحباً بك في مدار الأثر</h1>
          <p className="text-muted mt-2 max-w-2xl mx-auto">منصة ربط المخلفات الزراعية بالجهات الصناعية والتصنيعية لإعادة توظيفها.</p>
        </div>

        {session && (
          <div className="card-soft p-3 mt-6 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>أنت مسجّل حاليًا في <b>{PORTALS[session.role].label}</b>.</span>
            <Link to={`/${session.role}`} className="btn btn-ghost btn-sm">متابعة<ArrowLeft size={15} /></Link>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4 lg:gap-6 mt-8">
          <PortalCard kind="farmer" onVerified={onVerified} highlight={params.get('portal') === 'farmer'} />
          <PortalCard kind="company" onVerified={onVerified} highlight={params.get('portal') === 'company'} />
        </div>
      </main>
      <DemoFooter />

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
