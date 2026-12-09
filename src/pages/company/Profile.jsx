import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Save, Building2, UserRound, Wand2, Pencil, ShieldCheck } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { ENTITY_TYPES, CITIES } from '../../data/catalog';
import { DEMO_CREDENTIALS } from '../../data/demo';
import { validateMobile } from '../../lib/auth';
import { PageHeader, Notice, DemoBadge, SimBadge, Section } from '../../components/ui';
import { Group, F } from '../farmer/ProfileForm';
import { ResetDemo } from '../farmer/Profile';

const EMPTY = {
  orgName: '', cr: DEMO_CREDENTIALS.company.cr, entityType: ENTITY_TYPES[0], rep: '', mobile: DEMO_CREDENTIALS.company.mobile,
  email: '', city: 'المدينة المنورة', address: '', specialization: '',
};
const SAMPLE = {
  orgName: 'مصنع الواحة للمنتجات المستدامة (منشأة تجريبية)', entityType: 'مصنع', rep: 'سارة المفوّضة (اسم تجريبي)',
  email: 'demo@example.com', address: 'المنطقة الصناعية — عنوان تجريبي', specialization: 'تصنيع مظلات وأثاث خارجي من ألياف النخيل',
};

export function CompanyProfileForm({ initial, submitLabel, onSubmit }) {
  const [f, setF] = useState({ ...EMPTY, ...(initial || {}) });
  const [errs, setErrs] = useState({});
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = (ev) => {
    ev.preventDefault();
    const e = {};
    if (f.orgName.trim().length < 3) e.orgName = 'أدخل اسم المنشأة.';
    if (f.rep.trim().length < 3) e.rep = 'أدخل اسم المفوّض.';
    if (validateMobile(f.mobile)) e.mobile = validateMobile(f.mobile);
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'أدخل بريدًا إلكترونيًا صحيحًا.';
    if (f.address.trim().length < 4) e.address = 'أدخل عنوان المنشأة.';
    if (f.specialization.trim().length < 3) e.specialization = 'اذكر مجال التصنيع أو الخدمة.';
    setErrs(e);
    if (Object.keys(e).length) { document.getElementById(`cp-${Object.keys(e)[0]}`)?.focus(); return; }
    onSubmit({ ...f, orgName: f.orgName.trim(), rep: f.rep.trim(), address: f.address.trim(), specialization: f.specialization.trim() });
  };
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {!initial?.orgName && <div className="flex justify-end"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setF((s) => ({ ...s, ...SAMPLE }))}><Wand2 size={15} />تعبئة ببيانات تجريبية</button></div>}
      <Group icon={Building2} title="بيانات المنشأة">
        <F id="cp-orgName" label="اسم المنشأة" error={errs.orgName}><input id="cp-orgName" className="input" value={f.orgName} onChange={set('orgName')} /></F>
        <F id="cp-cr" label={<>رقم السجل التجاري <SimBadge className="ms-1">تحقق محاكى</SimBadge></>}><input id="cp-cr" className="input ltr num text-left bg-sand-soft" value={f.cr} readOnly /></F>
        <F id="cp-entityType" label="نوع الجهة"><select id="cp-entityType" className="input" value={f.entityType} onChange={set('entityType')}>{ENTITY_TYPES.map((t) => <option key={t}>{t}</option>)}</select></F>
        <F id="cp-city" label="المدينة"><select id="cp-city" className="input" value={f.city} onChange={set('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></F>
        <F id="cp-address" label="عنوان المنشأة" full error={errs.address}><input id="cp-address" className="input" value={f.address} onChange={set('address')} /></F>
        <F id="cp-specialization" label="مجال التصنيع أو الخدمة" full error={errs.specialization}><input id="cp-specialization" className="input" placeholder="مثال: أثاث خارجي، ألواح مركبة، تجهيز وجهات سياحية" value={f.specialization} onChange={set('specialization')} /></F>
      </Group>
      <Group icon={UserRound} title="المفوّض">
        <F id="cp-rep" label="اسم المفوّض" error={errs.rep}><input id="cp-rep" className="input" value={f.rep} onChange={set('rep')} /></F>
        <F id="cp-mobile" label="جوال المفوّض" error={errs.mobile}><input id="cp-mobile" className="input ltr num text-left" inputMode="tel" value={f.mobile} onChange={set('mobile')} /></F>
        <F id="cp-email" label="البريد الإلكتروني" error={errs.email}><input id="cp-email" type="email" className="input ltr text-left" value={f.email} onChange={set('email')} /></F>
      </Group>
      <button type="submit" className="btn btn-primary w-full sm:w-auto"><Save size={18} />{submitLabel}</button>
    </form>
  );
}

export function CompanySetup() {
  const nav = useNavigate();
  const { actions, toast, derived } = useApp();
  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة الشركة المصنّعة" title="تسجيل بيانات المنشأة" subtitle="تُعبّأ مرة واحدة، ويمكن تعديلها لاحقًا من «ملف المنشأة»." />
      <Notice className="mb-4">التحقق من السجل التجاري في هذه النسخة <b>محاكاة</b> ولا يتصل بوزارة التجارة. البيانات تُحفظ في هذا المتصفح فقط.</Notice>
      <CompanyProfileForm initial={derived.companyProfile} submitLabel="حفظ بيانات المنشأة والمتابعة"
        onSubmit={(p) => { actions.saveProfile('company', p); toast('تم حفظ بيانات المنشأة'); nav('/company', { replace: true }); }} />
    </div>
  );
}

export default function CompanyProfile() {
  const { derived, actions, toast } = useApp();
  const p = derived.companyProfile;
  const [edit, setEdit] = useState(false);
  const rows = [
    ['اسم المنشأة', p.orgName], ['السجل التجاري', <span className="ltr num">{p.cr}</span>], ['حالة التحقق', <span className="flex items-center gap-1"><ShieldCheck size={15} className="text-olive" />نشط <DemoBadge className="ms-1">نتيجة محاكاة</DemoBadge></span>],
    ['نوع الجهة', p.entityType], ['المجال', p.specialization], ['المفوّض', p.rep], ['الجوال', <span className="ltr num">{p.mobile}</span>],
    ['البريد', <span className="ltr">{p.email}</span>], ['المدينة', p.city], ['العنوان', p.address],
  ];
  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة الشركة المصنّعة" title="ملف المنشأة" actions={!edit && <button className="btn btn-primary" onClick={() => setEdit(true)}><Pencil size={17} />تعديل البيانات</button>} />
      {edit ? <CompanyProfileForm initial={p} submitLabel="حفظ التعديلات" onSubmit={(np) => { actions.saveProfile('company', np); setEdit(false); toast('تم تحديث ملف المنشأة'); }} /> : (
        <>
          <div className="card divide-y divide-line">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr] gap-3 p-3 text-sm"><div className="text-muted">{k}</div><div className="font-bold">{v}</div></div>)}</div>
          <Section title="بيانات العرض" className="mt-8"><ResetDemo /></Section>
        </>
      )}
    </div>
  );
}
