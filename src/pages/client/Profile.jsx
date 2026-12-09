import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Save, Hotel, UserRound, Wand2, Pencil, ShieldCheck } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { LOCATIONS } from '../../data/catalog';
import { DEMO_CREDENTIALS } from '../../data/demo';
import { validateMobile } from '../../lib/auth';
import { PageHeader, Notice, DemoBadge, SimBadge, Section } from '../../components/ui';
import { Group, F } from '../farmer/ProfileForm';
import { ResetDemo } from '../farmer/Profile';

export const VENUE_TYPES = ['منتجع / نُزل ريفي', 'فندق', 'مقهى تراثي', 'مطعم', 'مزار ومعلم سياحي', 'جهة سياحية حكومية', 'منظم فعاليات'];
const EMPTY = {
  orgName: '', cr: DEMO_CREDENTIALS.client.cr, venueType: VENUE_TYPES[0], district: 'quba', districtText: '', rep: '', mobile: DEMO_CREDENTIALS.client.mobile,
  email: '', address: '',
};
const SAMPLE = {
  orgName: 'نُزل قباء التراثي (منشأة تجريبية)', venueType: 'منتجع / نُزل ريفي', district: 'quba', rep: 'نورة المنسّقة (اسم تجريبي)',
  email: 'venue@example.com', address: 'طريق قباء — عنوان تجريبي',
};

export function ClientProfileForm({ initial, submitLabel, onSubmit }) {
  const [f, setF] = useState({ ...EMPTY, ...(initial || {}) });
  const [errs, setErrs] = useState({});
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = (ev) => {
    ev.preventDefault();
    const e = {};
    if (f.orgName.trim().length < 3) e.orgName = 'أدخل اسم المنشأة.';
    if (f.rep.trim().length < 3) e.rep = 'أدخل اسم المسؤول.';
    if (validateMobile(f.mobile)) e.mobile = validateMobile(f.mobile);
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'أدخل بريدًا إلكترونيًا صحيحًا.';
    if (f.district === 'other' && f.districtText.trim().length < 2) e.districtText = 'اكتب اسم الحي.';
    setErrs(e);
    if (Object.keys(e).length) { document.getElementById(`vp-${Object.keys(e)[0]}`)?.focus(); return; }
    onSubmit({ ...f, orgName: f.orgName.trim(), rep: f.rep.trim(), address: f.address.trim(), city: 'المدينة المنورة' });
  };
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {!initial?.orgName && <div className="flex justify-end"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setF((s) => ({ ...s, ...SAMPLE }))} data-testid="fill-sample"><Wand2 size={15} />تعبئة ببيانات تجريبية</button></div>}
      <Group icon={Hotel} title="بيانات المنشأة السياحية">
        <F id="vp-orgName" label="اسم المنشأة" error={errs.orgName}><input id="vp-orgName" className="input" value={f.orgName} onChange={set('orgName')} /></F>
        <F id="vp-cr" label={<>رقم السجل التجاري <SimBadge className="ms-1">تحقق محاكى</SimBadge></>}><input id="vp-cr" className="input ltr num text-left bg-sand-soft" value={f.cr} readOnly /></F>
        <F id="vp-venueType" label="نوع المنشأة"><select id="vp-venueType" className="input" value={f.venueType} onChange={set('venueType')}>{VENUE_TYPES.map((t) => <option key={t}>{t}</option>)}</select></F>
        <F id="vp-district" label="الحي (المدينة المنورة)"><select id="vp-district" className="input" value={f.district} onChange={set('district')}>{Object.values(LOCATIONS).map((l) => <option key={l.id} value={l.id}>{l.ar}</option>)}</select></F>
        {f.district === 'other' && <F id="vp-districtText" label="اسم الحي" error={errs.districtText}><input id="vp-districtText" className="input" value={f.districtText} onChange={set('districtText')} /></F>}
        <F id="vp-address" label="العنوان (اختياري)" full><input id="vp-address" className="input" value={f.address} onChange={set('address')} /></F>
      </Group>
      <Group icon={UserRound} title="مسؤول التواصل">
        <F id="vp-rep" label="الاسم" error={errs.rep}><input id="vp-rep" className="input" value={f.rep} onChange={set('rep')} /></F>
        <F id="vp-mobile" label="الجوال" error={errs.mobile}><input id="vp-mobile" className="input ltr num text-left" inputMode="tel" value={f.mobile} onChange={set('mobile')} /></F>
        <F id="vp-email" label="البريد الإلكتروني" error={errs.email}><input id="vp-email" type="email" className="input ltr text-left" value={f.email} onChange={set('email')} /></F>
      </Group>
      <button type="submit" className="btn btn-primary w-full sm:w-auto" data-testid="client-save"><Save size={18} />{submitLabel}</button>
    </form>
  );
}

export function ClientSetup() {
  const nav = useNavigate();
  const { actions, toast, derived } = useApp();
  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة العميل / الجهة السياحية" title="بيانات المنشأة السياحية" subtitle="تُعبّأ مرة واحدة، ويمكن تعديلها لاحقًا من «ملف المنشأة»." />
      <Notice className="mb-4">التحقق من السجل التجاري في هذه النسخة <b>محاكاة</b>. البيانات تُحفظ في هذا المتصفح فقط — لا تُدخل بيانات حقيقية.</Notice>
      <ClientProfileForm initial={derived.clientProfile} submitLabel="حفظ والمتابعة"
        onSubmit={(p) => { actions.saveProfile('client', p); toast('تم حفظ بيانات المنشأة'); nav('/client', { replace: true }); }} />
    </div>
  );
}

export default function ClientProfile() {
  const { derived, actions, toast } = useApp();
  const p = derived.clientProfile;
  const [edit, setEdit] = useState(false);
  const rows = [
    ['اسم المنشأة', p.orgName], ['السجل التجاري', <span className="ltr num">{p.cr}</span>], ['حالة التحقق', <span className="flex items-center gap-1"><ShieldCheck size={15} className="text-olive" />نشط <DemoBadge className="ms-1">نتيجة محاكاة</DemoBadge></span>],
    ['نوع المنشأة', p.venueType], ['الحي', derived.districtLabel(p)], ['المدينة', p.city || 'المدينة المنورة'], ['العنوان', p.address || '—'],
    ['المسؤول', p.rep], ['الجوال', <span className="ltr num">{p.mobile}</span>], ['البريد', <span className="ltr">{p.email}</span>],
  ];
  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة العميل / الجهة السياحية" title="ملف المنشأة" actions={!edit && <button className="btn btn-primary" onClick={() => setEdit(true)}><Pencil size={17} />تعديل البيانات</button>} />
      {edit ? (
        <ClientProfileForm initial={p} submitLabel="حفظ التعديلات" onSubmit={(np) => { actions.saveProfile('client', np); setEdit(false); toast('تم تحديث ملف المنشأة'); }} />
      ) : (
        <>
          <div className="card divide-y divide-line">
            {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr] gap-3 p-3 text-sm"><div className="text-muted">{k}</div><div className="font-bold">{v}</div></div>)}
          </div>
          <Section title="بيانات العرض" className="mt-8"><ResetDemo /></Section>
        </>
      )}
    </div>
  );
}
