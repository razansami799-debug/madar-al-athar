import { useState } from 'react';
import { Pencil, MapPin, RotateCcw } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { LOCATIONS } from '../../data/catalog';
import { PageHeader, Section, Modal, DemoBadge } from '../../components/ui';
import FarmerProfileForm from './ProfileForm';

export function ResetDemo() {
  const { actions, toast } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}><RotateCcw size={15} />إعادة ضبط بيانات العرض</button>
      <Modal open={open} onClose={() => setOpen(false)} title="إعادة ضبط بيانات العرض التجريبي">
        <p className="text-sm">سيُحذف كل ما أُدخل في هذا المتصفح في البوابتين (الملفات، المخلفات، الطلبات، المحفظة، المشاريع) والعودة للبيانات التجريبية الأولية، ثم تسجيل الخروج.</p>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <button className="btn btn-ghost" onClick={() => setOpen(false)}>إلغاء</button>
          <button className="btn btn-primary" onClick={() => { actions.reset(); actions.logout(); toast('تمت إعادة الضبط'); window.location.assign('/'); }}>إعادة الضبط</button>
        </div>
      </Modal>
    </>
  );
}

export default function FarmerProfile() {
  const { derived, actions, toast } = useApp();
  const p = derived.farmerProfile;
  const [edit, setEdit] = useState(false);
  const district = p.district === 'other' ? p.districtText : LOCATIONS[p.district]?.ar;
  const rows = [
    ['الاسم', p.name], ['رقم الهوية', <span className="ltr num">{p.nationalId} <DemoBadge className="ms-1">تجريبي</DemoBadge></span>], ['الجوال', <span className="ltr num">{p.mobile}</span>],
    ['البريد', p.email || '—'], ['اسم المزرعة', p.farmName], ['وصف الموقع', p.farmLocation || '—'], ['النشاط', p.activity],
    ['المساحة', p.size ? `${p.size.toLocaleString('ar-SA-u-nu-latn')} م²` : '—'], ['عدد النخيل', p.palms ?? '—'],
    ['المنطقة', p.region], ['المدينة', p.city], ['الحي', district], ['العنوان', p.address],
    ['الإحداثيات', <span className="ltr num">{p.lat}, {p.lng}{p.coordsApprox ? ' (approx.)' : ''}</span>],
  ];
  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة المزارعين" title="ملف المزرعة"
        actions={!edit && <button className="btn btn-primary" onClick={() => setEdit(true)}><Pencil size={17} />تعديل البيانات</button>} />
      {edit ? (
        <FarmerProfileForm initial={p} submitLabel="حفظ التعديلات" onSubmit={(np) => { actions.saveProfile('farmer', np); setEdit(false); toast('تم تحديث ملف المزرعة'); }} />
      ) : (
        <>
          <div className="card divide-y divide-line">
            {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr] gap-3 p-3 text-sm"><div className="text-muted">{k}</div><div className="font-bold">{v}</div></div>)}
          </div>
          <a className="btn btn-ghost btn-sm mt-3" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=15/${p.lat}/${p.lng}`}><MapPin size={15} />عرض على الخريطة</a>
          <Section title="بيانات العرض" className="mt-8"><ResetDemo /></Section>
        </>
      )}
    </div>
  );
}
