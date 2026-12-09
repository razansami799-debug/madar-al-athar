import { lazy, Suspense, useState } from 'react';
import { Save, User, Sprout, MapPin, Wand2 } from 'lucide-react';
import { LOCATIONS, CITIES, FARM_ACTIVITIES } from '../../data/catalog';
import { DEMO_CREDENTIALS } from '../../data/demo';
import { validateMobile } from '../../lib/auth';
import { DemoBadge } from '../../components/ui';

const MapPicker = lazy(() => import('../../components/MapPicker'));

const EMPTY = {
  name: '', nationalId: DEMO_CREDENTIALS.farmer.nationalId, mobile: DEMO_CREDENTIALS.farmer.mobile, email: '',
  farmName: '', farmLocation: '', region: 'منطقة المدينة المنورة', city: 'المدينة المنورة', district: 'oyoun', districtText: '',
  address: '', lat: '', lng: '', size: '', activity: FARM_ACTIVITIES[0], palms: '',
};
const SAMPLE = {
  name: 'خالد المزارع (اسم تجريبي)', email: '', farmName: 'مزرعة خالد التجريبية', farmLocation: 'شمال المدينة المنورة',
  district: 'oyoun', address: 'طريق العيون الزراعي — عنوان تجريبي', size: '12000', palms: '240',
};

export function Group({ icon: Icon, title, children }) {
  return (
    <fieldset className="card p-5">
      <legend className="sr-only">{title}</legend>
      <h2 className="font-bold text-olive-deep flex items-center gap-2 mb-4"><Icon size={18} className="text-gold" />{title}</h2>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </fieldset>
  );
}
export function F({ id, label, error, optional, full, children }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="label" htmlFor={id}>{label}{optional && <span className="text-muted font-normal text-xs"> (اختياري)</span>}</label>
      {children}
      {error && <p className="text-xs text-red-700 mt-1">{error}</p>}
    </div>
  );
}

export default function FarmerProfileForm({ initial, submitLabel, onSubmit }) {
  const [f, setF] = useState({ ...EMPTY, ...(initial || {}) });
  const [errs, setErrs] = useState({});
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const loc = LOCATIONS[f.district] || LOCATIONS.other;

  const validate = () => {
    const e = {};
    if (f.name.trim().length < 3) e.name = 'أدخل الاسم الكامل.';
    if (validateMobile(f.mobile)) e.mobile = validateMobile(f.mobile);
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'صيغة البريد غير صحيحة.';
    if (f.farmName.trim().length < 2) e.farmName = 'أدخل اسم المزرعة.';
    if (f.district === 'other' && !f.districtText.trim()) e.districtText = 'اكتب اسم الحي.';
    if (f.address.trim().length < 4) e.address = 'أدخل عنوان المزرعة.';
    if (f.lat !== '' && (Number.isNaN(+f.lat) || +f.lat < 16 || +f.lat > 33)) e.coords = 'إحداثيات غير صحيحة.';
    if (f.lng !== '' && (Number.isNaN(+f.lng) || +f.lng < 34 || +f.lng > 56)) e.coords = 'إحداثيات غير صحيحة.';
    if (f.size !== '' && !(+f.size > 0)) e.size = 'أدخل رقمًا موجبًا.';
    if (f.palms !== '' && !(Number.isInteger(+f.palms) && +f.palms >= 0)) e.palms = 'أدخل عددًا صحيحًا.';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrs(e);
    if (Object.keys(e).length) {
      document.getElementById(`pf-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    const hasCoords = f.lat !== '' && f.lng !== '';
    onSubmit({
      ...f, name: f.name.trim(), farmName: f.farmName.trim(), address: f.address.trim(),
      lat: hasCoords ? +f.lat : loc.lat, lng: hasCoords ? +f.lng : loc.lng, coordsApprox: !hasCoords,
      size: f.size === '' ? null : +f.size, palms: f.palms === '' ? null : +f.palms,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {!initial?.name && (
        <div className="flex justify-end">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setF((s) => ({ ...s, ...SAMPLE }))}><Wand2 size={15} />تعبئة ببيانات تجريبية</button>
        </div>
      )}
      <Group icon={User} title="البيانات الشخصية">
        <F id="pf-name" label="الاسم الكامل" error={errs.name}><input id="pf-name" className="input" value={f.name} onChange={set('name')} autoComplete="name" /></F>
        <F id="pf-nid" label={<>رقم الهوية الوطنية <DemoBadge className="ms-1">تجريبي</DemoBadge></>}><input id="pf-nid" className="input ltr num text-left bg-sand-soft" value={f.nationalId} readOnly /></F>
        <F id="pf-mobile" label="رقم الجوال" error={errs.mobile}><input id="pf-mobile" className="input ltr num text-left" inputMode="tel" value={f.mobile} onChange={set('mobile')} /></F>
        <F id="pf-email" label="البريد الإلكتروني" optional error={errs.email}><input id="pf-email" type="email" className="input ltr text-left" value={f.email} onChange={set('email')} /></F>
      </Group>

      <Group icon={Sprout} title="بيانات المزرعة">
        <F id="pf-farmName" label="اسم المزرعة" error={errs.farmName}><input id="pf-farmName" className="input" value={f.farmName} onChange={set('farmName')} /></F>
        <F id="pf-farmLocation" label="موقع المزرعة (وصف مختصر)" optional><input id="pf-farmLocation" className="input" placeholder="مثال: شمال المدينة قرب طريق العيون" value={f.farmLocation} onChange={set('farmLocation')} /></F>
        <F id="pf-activity" label="النشاط الزراعي الرئيسي"><select id="pf-activity" className="input" value={f.activity} onChange={set('activity')}>{FARM_ACTIVITIES.map((a) => <option key={a}>{a}</option>)}</select></F>
        <F id="pf-size" label="مساحة المزرعة (م²)" optional error={errs.size}><input id="pf-size" className="input num" inputMode="numeric" value={f.size} onChange={set('size')} /></F>
        <F id="pf-palms" label="عدد النخيل" optional error={errs.palms}><input id="pf-palms" className="input num" inputMode="numeric" value={f.palms} onChange={set('palms')} /></F>
      </Group>

      <Group icon={MapPin} title="الموقع">
        <F id="pf-region" label="المنطقة"><select id="pf-region" className="input" value={f.region} onChange={set('region')}><option>منطقة المدينة المنورة</option></select></F>
        <F id="pf-city" label="المدينة / المحافظة"><select id="pf-city" className="input" value={f.city} onChange={set('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></F>
        <F id="pf-district" label="الحي">
          <select id="pf-district" className="input" value={f.district} onChange={(e) => setF((s) => ({ ...s, district: e.target.value, lat: '', lng: '' }))}>
            {Object.values(LOCATIONS).map((l) => <option key={l.id} value={l.id}>{l.ar}</option>)}
          </select>
        </F>
        {f.district === 'other'
          ? <F id="pf-districtText" label="اسم الحي" error={errs.districtText}><input id="pf-districtText" className="input" value={f.districtText} onChange={set('districtText')} /></F>
          : <div className="hidden sm:block" />}
        <F id="pf-address" label="عنوان المزرعة" full error={errs.address}><input id="pf-address" className="input" value={f.address} onChange={set('address')} /></F>
        <div className="sm:col-span-2">
          <div className="label">الموقع على الخريطة</div>
          <Suspense fallback={<div className="h-[260px] rounded-2xl bg-sand-soft border border-line" />}>
            <MapPicker value={f.lat !== '' && f.lng !== '' ? { lat: +f.lat, lng: +f.lng } : null} center={loc} onChange={(c) => setF((s) => ({ ...s, lat: String(c.lat), lng: String(c.lng) }))} />
          </Suspense>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <input id="pf-coords" aria-label="خط العرض" className="input ltr num text-left" placeholder={`Lat ${loc.lat}`} value={f.lat} onChange={set('lat')} />
            <input aria-label="خط الطول" className="input ltr num text-left" placeholder={`Lng ${loc.lng}`} value={f.lng} onChange={set('lng')} />
          </div>
          {errs.coords && <p className="text-xs text-red-700 mt-1">{errs.coords}</p>}
          <p className="text-xs text-muted mt-1">إن لم تحدد موقعًا يُستخدم مركز الحي كموقع تقريبي. لا يُعرض موقع المزرعة الدقيق للجهات — يظهر لها الحي فقط.</p>
        </div>
      </Group>

      <button type="submit" className="btn btn-primary w-full sm:w-auto"><Save size={18} />{submitLabel}</button>
    </form>
  );
}
