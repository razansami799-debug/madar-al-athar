import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../state/AppState';
import { aiStatus } from '../lib/classify';
import { detectAR } from '../lib/ar';
import { PageHeader, Tone, Modal } from '../components/ui';

const ROWS = [
  ['بوابة المزارع: تسجيل المخلفات بـ6 خطوات، رفع صورة/كاميرا/عينات، تأكيد قبل الحفظ', 'impl'],
  ['حفظ البيانات (السجلات، المحفظة، الطلبات، التركيبات) في localStorage مع مزامنة بين التبويبات', 'impl'],
  ['محرك التوصيات بقواعد شفافة من جداول الكميات الفعلية للنماذج', 'impl'],
  ['عارض ثلاثي الأبعاد (model-viewer): تدوير، تكبير، تحريك، دوران تلقائي، إعادة ضبط، ملء الشاشة، لقطة، معاينة المواد', 'impl'],
  ['نماذج GLB/USDZ مختلفة لكل منتج بالمقاس الحقيقي', 'impl'],
  ['محفظة النقاط: خصم فعلي، منع الرصيد السالب، منع الاستبدال المكرر، رموز قسائم فريدة، سجل، CSV', 'impl'],
  ['شهادة الاستدامة PDF/PNG من التوريدات الموثّقة فقط', 'impl'],
  ['رموز QR حقيقية لمسارات تعمل (المنتجات، AR، القصص) وقصص مضمّنة في الرابط', 'impl'],
  ['تصدير CSV (المخلفات، الدفعات، جدول الكميات، سجل المحفظة)', 'impl'],
  ['رفع خط المدينة الرسمي (TTF/OTF/WOFF/WOFF2) أو ضبطه بمتغير بيئة', 'impl'],
  ['تصنيف الصور بالذكاء الاصطناعي', 'ai'],
  ['الشركات والمزارع الأخرى والمكافآت ومقدّموها', 'sim'],
  ['النقاط الافتتاحية (450) وسجلات المزارع خالد', 'sim'],
  ['تقدير الأثر البيئي (مكافئ النخيل) والكتل في جداول الكميات', 'sim'],
  ['الدفع/صرف القسائم، الحسابات وتسجيل الدخول، قاعدة بيانات مشتركة بين المستخدمين', 'none'],
  ['واقع معزز حقيقي WebXR (hit-test) / Scene Viewer', 'device-android'],
  ['واقع معزز حقيقي AR Quick Look (USDZ)', 'device-ios'],
  ['معاينة بالكاميرا (ليست AR)', 'device-cam'],
  ['خط المدينة الرسمي', 'font'],
];

const KIND = {
  impl: ['منفّذ ويعمل', 'olive'],
  sim: ['بيانات/منطق محاكاة', 'gold'],
  none: ['غير منفّذ في هذا الإصدار', 'red'],
  ai: ['يعتمد على مفتاح API', 'gold'],
  'device-android': ['يعتمد على الجهاز (Android + ARCore)', 'gold'],
  'device-ios': ['يعتمد على الجهاز (iPhone/iPad Safari)', 'gold'],
  'device-cam': ['يعتمد على الجهاز (كاميرا + HTTPS)', 'gold'],
  font: ['يعتمد على توفير الملف', 'gold'],
};

export default function Status() {
  const { actions, toast } = useApp();
  const [ai, setAi] = useState(null);
  const [ar, setAr] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const font = document.documentElement.dataset.madinahFont;
  useEffect(() => { aiStatus().then(setAi); detectAR().then(setAr); }, []);
  const live = {
    ai: ai == null ? 'جارٍ الفحص…' : ai === 'configured' ? 'مفعّل على الخادم (Claude Vision)' : ai === 'not_configured' ? 'غير مفعّل (لا يوجد مفتاح) — تُستخدم محاكاة موسومة بوضوح' : 'الخادم غير متاح — تُستخدم محاكاة موسومة بوضوح',
    'device-android': ar ? (ar.webxr ? 'مدعوم هنا (WebXR)' : ar.isAndroid ? 'Android: عبر Scene Viewer إن توفّر ARCore' : 'غير متاح على هذا الجهاز') : '…',
    'device-ios': ar ? (ar.quickLook ? 'مدعوم هنا' : 'غير متاح على هذا الجهاز') : '…',
    'device-cam': ar ? (ar.camera && ar.secure ? 'متاح' : 'غير متاح') : '…',
    font: font === 'loaded' ? 'مُحمّل' : 'غير مُحمّل — Tajawal بديل',
  };
  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="الشفافية" title="ما المنفّذ وما المحاكى؟" subtitle="جدول صريح بحالة كل ميزة في هذا الإصدار التجريبي (MVP)، مع فحص مباشر لقدرات جهازك."
        actions={<button className="btn btn-ghost" onClick={() => setConfirm(true)}><RotateCcw size={17} />إعادة ضبط البيانات التجريبية</button>} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[620px]">
          <thead className="bg-sand-soft text-muted"><tr><th className="p-3 text-start">الميزة</th><th className="p-3 text-start">الحالة</th><th className="p-3 text-start">على جهازك الآن</th></tr></thead>
          <tbody>{ROWS.map(([t, k]) => (
            <tr key={t} className="border-t border-line align-top"><td className="p-3">{t}</td><td className="p-3"><Tone tone={KIND[k][1]}>{KIND[k][0]}</Tone></td><td className="p-3 text-xs">{live[k] || '—'}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <div className="card p-4 mt-4 text-sm leading-7">
        <b>مصادر النماذج:</b> المنتجان P01 (مظلة السعفة) وP02 (مظلة النخلة) نموذجا Blender أُنشئا لهذا المشروع من الصورتين المرجعيتين المرفقتين (P01 إعادة بناء تقريبية، وP02 مستوحاة من مطعم Lucida لمكتب Shahira Fahmy Architects وليست نسخة منه). الصور مُصيّرة بمحرك Cycles وليست صورًا فوتوغرافية، والأشخاص فيها مجسّمات مبسطة للمقياس. التكاليف تقديرية من أسعار وحدات مفترضة. التصاميم تحتاج اعتمادًا إنشائيًا واختبارات حريق قبل التصنيع.
        <div className="mt-2"><Link className="underline text-olive" to="/settings/fonts">إعدادات الخط</Link></div>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="إعادة ضبط البيانات">
        <p className="text-sm">سيتم حذف كل ما سجّلته في هذا المتصفح (السجلات، القسائم، الطلبات، التركيبات) والعودة إلى البيانات التجريبية الأولية.</p>
        <div className="grid grid-cols-2 gap-2 mt-4"><button className="btn btn-ghost" onClick={() => setConfirm(false)}>إلغاء</button>
          <button className="btn btn-primary" onClick={() => { actions.reset(); setConfirm(false); toast('تمت إعادة الضبط'); }}>إعادة الضبط</button></div>
      </Modal>
    </div>
  );
}
