import { useNavigate } from 'react-router';
import { useApp } from '../../state/AppState';
import { PageHeader, Notice } from '../../components/ui';
import FarmerProfileForm from './ProfileForm';

export default function FarmerSetup() {
  const nav = useNavigate();
  const { actions, toast, derived } = useApp();
  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة المزارعين" title="تسجيل بيانات المزرعة" subtitle="تُعبّأ هذه البيانات مرة واحدة فقط، ويمكن تعديلها لاحقًا من «ملف المزرعة»." />
      <Notice className="mb-4">بيانات تجريبية تُحفظ في هذا المتصفح فقط. لا تُدخل بيانات شخصية حقيقية.</Notice>
      <FarmerProfileForm initial={derived.farmerProfile} submitLabel="حفظ بيانات المزرعة والمتابعة"
        onSubmit={(p) => { actions.saveProfile('farmer', p); toast('تم حفظ بيانات المزرعة'); nav('/farmer', { replace: true }); }} />
    </div>
  );
}
