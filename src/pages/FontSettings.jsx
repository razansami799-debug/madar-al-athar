import { useEffect, useRef, useState } from 'react';
import { Type, Upload, Trash2, CircleCheck, CircleAlert, Link2 } from 'lucide-react';
import { useApp } from '../state/AppState';
import { uploadFont, removeUploadedFont, setEditorialHeadings, ENV_URL } from '../lib/fonts';
import { PageHeader, Notice, Section, Tone } from '../components/ui';

const SAMPLE = 'مدار الأثر — نحوّل مخلفات النخيل إلى منتجات سياحية مستدامة ٠١٢٣٤٥٦٧٨٩';

export default function FontSettings() {
  const { state, actions, toast } = useApp();
  const [info, setInfo] = useState(window.__madarFont || { status: document.documentElement.dataset.madinahFont || 'missing' });
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  useEffect(() => {
    const on = (e) => setInfo(e.detail);
    window.addEventListener('madar-font', on);
    return () => window.removeEventListener('madar-font', on);
  }, []);

  const onFile = async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    setBusy(true);
    try {
      const i = await uploadFont(f);
      window.__madarFont = i; setInfo(i);
      toast(`تم تحميل الخط «${f.name}» وتطبيقه`);
    } catch (err) {
      toast(err?.message?.startsWith('صيغة') || err?.message?.startsWith('حجم') ? err.message : 'تعذّر قراءة ملف الخط. تأكد أنه ملف خط صالح.', 'error');
    } finally { setBusy(false); }
  };
  const remove = async () => {
    const i = await removeUploadedFont();
    window.__madarFont = i; setInfo(i);
    toast('تمت إزالة الخط المرفوع', 'info');
  };
  const loaded = info.status === 'loaded';

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="الإعدادات" title="خط المدينة الرسمي" subtitle="الموقع مُعدّ لاستخدام خط المدينة الرسمي عند توفيره. لم يُرفق ملف الخط الرسمي مع هذا المشروع، لذلك لا يُعرض أي خط بديل على أنه الخط الرسمي." />
      <div className={`card p-4 flex items-start gap-3 ${loaded ? 'border-olive' : 'border-gold'}`}>
        {loaded ? <CircleCheck className="text-olive shrink-0" /> : <CircleAlert className="text-gold shrink-0" />}
        <div className="text-sm">
          {loaded ? <><b>خط مخصص مُحمّل:</b> <span className="ltr">{info.name}</span> ({info.origin === 'env' ? 'من متغير البيئة VITE_CUSTOM_MADINAH_FONT_URL' : 'مرفوع في هذا المتصفح'}). يُطبّق على اسم العائلة MadinahOfficial. تأكد أنه ملف الخط الرسمي المرخّص.</>
            : info.status === 'error' ? <><b>تعذّر تحميل الخط من الرابط المحدد</b> (<span className="ltr break-all">{info.name}</span>). يُستخدم الآن الخط البديل Tajawal.</>
              : <><b>الخط الرسمي غير مُحمّل.</b> يُستخدم حاليًا الخط البديل <b>Tajawal</b> (ثم Readex Pro)، وخط <b>Amiri</b> للعناوين التحريرية. هذه خطوط بديلة مفتوحة المصدر وليست خط المدينة.</>}
        </div>
      </div>

      <Section title="رفع ملف الخط" className="mt-6">
        <div className="card p-4">
          <input ref={input} type="file" accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2" className="hidden" onChange={onFile} />
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => input.current?.click()} disabled={busy}><Upload size={17} />{busy ? 'جارٍ التحميل…' : 'اختيار ملف TTF / OTF / WOFF / WOFF2'}</button>
            {loaded && info.origin === 'upload' && <button className="btn btn-ghost" onClick={remove}><Trash2 size={17} />إزالة الخط المرفوع</button>}
          </div>
          <p className="text-xs text-muted mt-2">يُحفظ الملف في هذا المتصفح فقط (IndexedDB) ولا يُرفع إلى أي خادم. الحد الأقصى 15MB.</p>
        </div>
      </Section>

      <Section title="ضبط دائم عبر متغير البيئة">
        <div className="card p-4 text-sm space-y-2">
          <div className="flex items-center gap-2"><Link2 size={16} className="text-gold" /><code className="ltr">VITE_CUSTOM_MADINAH_FONT_URL</code> <Tone tone={ENV_URL ? 'olive' : 'muted'}>{ENV_URL ? 'مضبوط' : 'غير مضبوط'}</Tone></div>
          <p className="text-muted">ضع ملف الخط في <code className="ltr">public/fonts/</code> واضبط المتغير على <code className="ltr">/fonts/Madinah.woff2</code> ثم أعد البناء، ليُحمّل الخط لكل الزوار.</p>
        </div>
      </Section>

      <Section title="العناوين التحريرية">
        <label className="card p-4 flex items-center gap-3 cursor-pointer">
          <input type="checkbox" className="accent-olive w-5 h-5" checked={state.settings.headingEditorial}
            onChange={(e) => { actions.settings({ headingEditorial: e.target.checked }); setEditorialHeadings(e.target.checked); }} />
          <span className="text-sm">استخدام خط <b>Amiri</b> للعناوين الرئيسية (عند الإلغاء تستخدم العناوين خط الواجهة)</span>
        </label>
      </Section>

      <Section title="معاينة">
        <div className="card p-5 space-y-4">
          <div><div className="text-xs text-muted mb-1">خط الواجهة الحالي</div><p className="text-2xl" style={{ fontFamily: 'var(--font-ar)' }}>{SAMPLE}</p></div>
          <div><div className="text-xs text-muted mb-1">MadinahOfficial {loaded ? '' : '(غير مُحمّل — يظهر الخط البديل)'}</div><p className="text-2xl" style={{ fontFamily: '"MadinahOfficial", "Tajawal"' }}>{SAMPLE}</p></div>
          <div><div className="text-xs text-muted mb-1">Tajawal (بديل)</div><p className="text-2xl" style={{ fontFamily: 'Tajawal' }}>{SAMPLE}</p></div>
          <div><div className="text-xs text-muted mb-1">Readex Pro (بديل)</div><p className="text-2xl" style={{ fontFamily: '"Readex Pro"' }}>{SAMPLE}</p></div>
          <div><div className="text-xs text-muted mb-1">Amiri (تحريري)</div><p className="text-2xl" style={{ fontFamily: 'Amiri' }}>{SAMPLE}</p></div>
        </div>
      </Section>
      <Notice><Type size={14} className="inline" /> لن يعرض الموقع أي خط بديل باسم «خط المدينة». تظهر حالة الخط هنا بدقة.</Notice>
    </div>
  );
}
