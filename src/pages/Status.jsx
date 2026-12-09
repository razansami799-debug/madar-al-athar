import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../state/AppState';
import { aiStatus } from '../lib/classify';
import { detectAR } from '../lib/ar';
import { PageHeader, Tone, Modal } from '../components/ui';

const ROWS = [
  ['ثلاث بوابات منفصلة (المزارع / الشركة المصنّعة / العميل أو الجهة السياحية) يُدخل إليها من بطاقات الصفحة الرئيسية فقط، مع ملف لكل بوابة يُعبّأ مرة واحدة', 'impl'],
  ['تسجيل الدخول بالهوية الوطنية أو السجل التجاري — بيانات خيالية ثابتة، دون أي اتصال بالنفاذ الوطني أو أبشر أو وزارة التجارة', 'sim'],
  ['إدارة عدة مزارع للمزارع («مزارعي») واختيار المزرعة عند تسجيل المخلفات', 'impl'],
  ['تسجيل المخلفات بست خطوات (صورة/كاميرا/عينة، النوع، الكمية، الجودة، الموقع، المراجعة) برقم إدراج فريد', 'impl'],
  ['سوق المخلفات للجهات مع التصفية وطلب التوريد، وموافقة المزارع (قبول / رفض / عرض معدّل) واتفاقية توريد', 'impl'],
  ['خصم الكمية المتفق عليها من المتاح، ومنع الطلب أو القبول بأكثر من المتاح', 'impl'],
  ['التسليم وتأكيد الاستلام بالوزن ← اكتمال التوريد ← نقاط المحفظة وشهادة الاستدامة', 'impl'],
  ['مشاركة البيانات بين البوابات الثلاث عبر حالة مركزية محفوظة في localStorage (ومزامنة بين تبويبات المتصفح نفسه)', 'impl'],
  ['المحادثة المباشرة بين العميل والمصنع — تعمل بين تبويبات المتصفح نفسه فقط؛ لا تصل الرسائل إلى جهاز أو شخص آخر', 'sim'],
  ['طلبات العملاء (الكمية، موقع الوجهة) وتتبّع الحالة: قيد المراجعة ← جاري التصنيع ← تم التركيب', 'impl'],
  ['المدفوعات المتاحة للمصنع وأسعار المنتجات — قيم تقديرية من جداول الكميات، دون أي دفع فعلي', 'sim'],
  ['عدّاد رموز QR المطبوعة والمسوحة — يُحتسب في هذا المتصفح فقط ويبدأ بقيم تجريبية', 'sim'],
  ['مزامنة بين أجهزة أو مستخدمين مختلفين (قاعدة بيانات مشتركة)', 'none'],
  ['عارض ثلاثي الأبعاد (model-viewer المبني على Three.js) لأربعة نماذج قابلة للتبديل والتدوير: P01 وP02 والطاولة P03 والكرسي P04 بالمقاس الحقيقي', 'impl'],
  ['ملفات PDF والمواصفات وجدول الكميات BOQ/BOM ورسومات DXF لكل منتج', 'impl'],
  ['طلبات التصنيع والمشاريع ورمز QR لقصة المنتج بعد التركيب', 'impl'],
  ['تقدم مراحل المشروع (مراجعة، تصنيع، تركيب)', 'sim'],
  ['تصنيف الصور بالذكاء الاصطناعي', 'ai'],
  ['المزارع والجهات الأخرى والإدراجات والطلبات الموسومة «تجريبي»، والمكافآت ومقدّموها', 'sim'],
  ['الدفع، العقود، صرف القسائم، جهات النقل', 'none'],
  ['واقع معزز حقيقي WebXR (hit-test) / Scene Viewer', 'device-android'],
  ['واقع معزز حقيقي AR Quick Look (USDZ)', 'device-ios'],
  ['معاينة بالكاميرا (ليست AR)', 'device-cam'],
  ['الخطوط: Readex Pro وTajawal (خطوط Google مفتوحة المصدر مضمّنة في الموقع)', 'impl'],
];

const KIND = {
  impl: ['منفّذ ويعمل', 'olive'],
  sim: ['بيانات/منطق محاكاة', 'gold'],
  none: ['غير منفّذ في هذا الإصدار', 'red'],
  ai: ['يعتمد على مفتاح API', 'gold'],
  'device-android': ['يعتمد على الجهاز (Android + ARCore)', 'gold'],
  'device-ios': ['يعتمد على الجهاز (iPhone/iPad Safari)', 'gold'],
  'device-cam': ['يعتمد على الجهاز (كاميرا + HTTPS)', 'gold'],
};

export default function Status() {
  const { actions, toast } = useApp();
  const [ai, setAi] = useState(null);
  const [ar, setAr] = useState(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { aiStatus().then(setAi); detectAR().then(setAr); }, []);
  const live = {
    ai: ai == null ? 'جارٍ الفحص…' : ai === 'configured' ? 'مفعّل على الخادم (Claude Vision)' : ai === 'not_configured' ? 'غير مفعّل (لا يوجد مفتاح) — تُستخدم محاكاة موسومة بوضوح' : 'الخادم غير متاح — تُستخدم محاكاة موسومة بوضوح',
    'device-android': ar ? (ar.webxr ? 'مدعوم هنا (WebXR)' : ar.isAndroid ? 'Android: عبر Scene Viewer إن توفّر ARCore' : 'غير متاح على هذا الجهاز') : '…',
    'device-ios': ar ? (ar.quickLook ? 'مدعوم هنا' : 'غير متاح على هذا الجهاز') : '…',
    'device-cam': ar ? (ar.camera && ar.secure ? 'متاح' : 'غير متاح') : '…',
  };
  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="الشفافية" title="ما المنفّذ وما المحاكى؟" subtitle="جدول صريح بحالة كل ميزة في هذه النسخة التجريبية، مع فحص مباشر لقدرات جهازك. هذه نسخة عرض وليست منصة حكومية مرتبطة رسميًا."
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
        <b>مصادر النماذج:</b> المنتجات الأربعة نماذج Blender أُنشئت لهذا المشروع: P01 (مظلة السعفة) وP02 (مظلة النخلة) من الصورتين المرجعيتين المرفقتين (P01 إعادة بناء تقريبية، وP02 مستوحاة من مطعم Lucida لمكتب Shahira Fahmy Architects وليست نسخة منه)، وP03 (طاولة الواحة) وP04 (كرسي الاستراحة) تصميمان أصليان للمشروع من الخوص والجريد والليف على إطار خشبي. الصور مُصيّرة بمحرك Cycles وليست صورًا فوتوغرافية، والأشخاص فيها مجسّمات مبسطة للمقياس. التكاليف تقديرية من أسعار وحدات مفترضة. التصاميم تحتاج اعتمادًا إنشائيًا واختبارات حريق قبل التصنيع.
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="إعادة ضبط البيانات">
        <p className="text-sm">سيتم حذف كل ما أُدخل في هذا المتصفح في البوابات الثلاث والعودة إلى البيانات التجريبية الأولية، ثم تسجيل الخروج.</p>
        <div className="grid grid-cols-2 gap-2 mt-4"><button className="btn btn-ghost" onClick={() => setConfirm(false)}>إلغاء</button>
          <button className="btn btn-primary" onClick={() => { actions.reset(); actions.logout(); setConfirm(false); toast('تمت إعادة الضبط'); }}>إعادة الضبط</button></div>
      </Modal>
    </div>
  );
}
