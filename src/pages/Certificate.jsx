import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Award, FileDown, ImageDown, Loader2, Lock } from 'lucide-react';
import { useApp } from '../state/AppState';
import { WASTE_MATERIALS, fmtKg } from '../data/catalog';
import { PageHeader, Notice, Empty, DemoBadge } from '../components/ui';
import { certificatePreview, downloadCertificatePDF, downloadCertificatePNG } from '../lib/certificate';
import { impactOf } from '../lib/recommend';
import { fmtDate } from '../lib/files';

export default function Certificate() {
  const { state, derived, toast } = useApp();
  const [img, setImg] = useState(null);
  const [busy, setBusy] = useState('');
  const verified = derived.verified;
  const kg = derived.verifiedKg;

  const data = useMemo(() => {
    const mats = [...new Set(verified.map((r) => WASTE_MATERIALS[r.material]?.ar))].join('، ');
    const imp = impactOf(kg);
    const last = verified.map((r) => r.verifiedAt).sort().pop();
    return {
      name: state.farmer.name,
      location: state.farmer.locationLabel,
      kgText: fmtKg(kg),
      contribution: `المواد: ${mats} — ${verified.length} توريد موثّق — يعادل تقديريًا مخلفات ${imp.palmsEquivalent.toFixed(0)} نخلة سنويًا`,
      ref: `MDR-C-${(last || '').slice(0, 10).replace(/-/g, '')}-${String(Math.round(kg)).padStart(5, '0')}`,
      date: fmtDate(new Date().toISOString()),
      status: 'بيانات تجريبية (MVP)',
    };
  }, [verified, kg, state.farmer]);

  useEffect(() => {
    if (!verified.length) return;
    let alive = true;
    setImg(null);
    certificatePreview(data).then((u) => alive && setImg(u)).catch(() => alive && toast('تعذّر إنشاء المعاينة', 'error'));
    return () => { alive = false; };
  }, [data, verified.length, toast]);

  const run = async (kind) => {
    setBusy(kind);
    try {
      if (kind === 'pdf') await downloadCertificatePDF(data); else await downloadCertificatePNG(data);
      toast(kind === 'pdf' ? 'تم تنزيل الشهادة PDF' : 'تم تنزيل الشهادة PNG');
    } catch { toast('تعذّر إنشاء الملف', 'error'); } finally { setBusy(''); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة المزارع" title="شهادة الاستدامة" subtitle="تُصدر الشهادة من التوريدات الموثّقة بالوزن فقط — لا تُحتسب المخلفات المسجّلة غير المستلمة."
        actions={verified.length > 0 && <>
          <button className="btn btn-primary" onClick={() => run('pdf')} disabled={!!busy}>{busy === 'pdf' ? <Loader2 size={17} className="animate-spin" /> : <FileDown size={17} />}تنزيل PDF</button>
          <button className="btn btn-ghost" onClick={() => run('png')} disabled={!!busy}>{busy === 'png' ? <Loader2 size={17} className="animate-spin" /> : <ImageDown size={17} />}PNG</button>
        </>}>
        <DemoBadge className="mt-3" />
      </PageHeader>
      {verified.length === 0 ? (
        <Empty icon={Lock} title="لا توجد توريدات موثّقة بعد" text="تصبح الشهادة متاحة بعد أن تؤكد جهة مستلمة وزن توريد واحد على الأقل." action={<Link to="/farmer/waste" className="btn btn-primary">مخلفاتي</Link>} />
      ) : (
        <>
          <div className="card p-2 bg-white">
            {img ? <img src={img} alt="معاينة شهادة الاستدامة" className="w-full rounded-2xl" /> : <div className="aspect-[1.414] grid place-items-center"><Loader2 className="animate-spin text-olive" /></div>}
          </div>
          <div className="grid sm:grid-cols-3 gap-3 mt-4 text-sm">
            <div className="card p-3"><div className="text-muted">الكمية الموثّقة</div><div className="font-bold num">{fmtKg(kg)}</div></div>
            <div className="card p-3"><div className="text-muted">عدد التوريدات</div><div className="font-bold num">{verified.length}</div></div>
            <div className="card p-3"><div className="text-muted">رقم الشهادة</div><div className="font-bold ltr text-start">{data.ref}</div></div>
          </div>
          <Notice className="mt-4" title="حدود الشهادة"><Award size={14} className="inline" /> وثيقة عرض لمنصة تجريبية؛ ليست شهادة معتمدة من جهة رسمية. الأثر البيئي تقدير إرشادي.</Notice>
        </>
      )}
    </div>
  );
}
