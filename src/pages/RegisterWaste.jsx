import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Camera, Upload, Image as ImageIcon, Sparkles, Loader2, Check, ChevronRight, ChevronLeft, MapPin, Scale, CircleAlert, Video, X } from 'lucide-react';
import { useApp } from '../state/AppState';
import { WASTE_MATERIALS, QUALITIES, LOCATIONS, fmtKg } from '../data/catalog';
import { classify, fileToCompressedDataURL, thumbnail } from '../lib/classify';
import { estimatePoints, recommend, POINTS_RULE } from '../lib/recommend';
import { PageHeader, SimBadge, Notice, Modal, Tone } from '../components/ui';

const STEPS = ['الصورة', 'التحليل', 'الجودة', 'الكمية', 'الموقع', 'المراجعة'];
const SAMPLES = Object.values(WASTE_MATERIALS).map((m) => ({ material: m.id, src: m.sample, ar: m.ar }));

function WebcamModal({ open, onClose, onCapture }) {
  const video = useRef(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!open) return undefined;
    let stream;
    setErr('');
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1600 } }, audio: false })
      .then((s) => { stream = s; if (video.current) { video.current.srcObject = s; video.current.play().catch(() => {}); } })
      .catch((e) => setErr(e?.name === 'NotAllowedError' ? 'تم رفض إذن الكاميرا. يمكنك السماح بها من إعدادات المتصفح أو رفع صورة بدلًا من ذلك.' : 'تعذّر الوصول إلى الكاميرا على هذا الجهاز.'));
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, [open]);
  const snap = () => {
    const v = video.current; if (!v?.videoWidth) return;
    const c = document.createElement('canvas');
    const s = Math.min(1, 1024 / Math.max(v.videoWidth, v.videoHeight));
    c.width = v.videoWidth * s; c.height = v.videoHeight * s;
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    onCapture(c.toDataURL('image/jpeg', 0.82));
  };
  return (
    <Modal open={open} onClose={onClose} title="التقاط صورة بالكاميرا">
      {err ? <Notice tone="warn">{err}</Notice> : (
        <div>
          <video ref={video} playsInline muted className="w-full rounded-2xl bg-ink aspect-[4/3] object-cover" />
          <button className="btn btn-primary w-full mt-3" onClick={snap}><Camera size={18} />التقاط</button>
        </div>
      )}
    </Modal>
  );
}

export default function RegisterWaste() {
  const nav = useNavigate();
  const { actions, toast } = useApp();
  const [step, setStep] = useState(0);
  const [image, setImage] = useState(null);
  const [sampleMaterial, setSampleMaterial] = useState(null);
  const [ai, setAi] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [material, setMaterial] = useState(null);
  const [quality, setQuality] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [location, setLocation] = useState('oyoun');
  const [confirmed, setConfirmed] = useState(false);
  const [cam, setCam] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);
  const captureRef = useRef(null);

  const onFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast('الملف المختار ليس صورة.', 'error'); return; }
    if (file.size > 25 * 1024 * 1024) { toast('حجم الصورة كبير جدًا (الحد 25MB).', 'error'); return; }
    try {
      const url = await fileToCompressedDataURL(file);
      setImage(url); setSampleMaterial(null); setAi(null);
    } catch { toast('تعذّرت قراءة الصورة. جرّب صورة أخرى.', 'error'); }
  };

  const analyze = async () => {
    setAnalyzing(true); setAi(null);
    try {
      const r = await classify(image, sampleMaterial);
      setAi(r);
      if (r.material) setMaterial(r.material);
      if (r.quality) setQuality(r.quality);
    } catch {
      toast('تعذّر التحليل. اختر نوع المادة يدويًا.', 'error');
      setAi({ source: 'error' });
    } finally { setAnalyzing(false); }
  };

  useEffect(() => { if (step === 1 && image && !ai && !analyzing) analyze(); /* eslint-disable-next-line */ }, [step]);

  const qty = Number(quantity);
  const qtyValid = Number.isFinite(qty) && qty >= 10 && qty <= 50000;
  const canNext = [Boolean(image), Boolean(material), Boolean(quality), qtyValid, Boolean(location), confirmed][step];
  const points = material && quality && qtyValid ? estimatePoints(material, qty, quality) : 0;
  const recs = material && quality && qtyValid ? recommend({ material, quantity: qty, quality }) : [];

  const save = async () => {
    if (!confirmed || saving) return;
    setSaving(true);
    try {
      const thumb = sampleMaterial ? image : await thumbnail(image, 520);
      const rec = actions.addRecord({ material, quality, quantity: qty, location, image: thumb, ai: { source: ai?.source, suggested: ai?.material, confidence: ai?.confidence }, estimatedPoints: points });
      toast('تم حفظ السجل. ظهرت الدفعة الآن في بوابة الشركات.');
      nav(`/farmer/recommendations/${rec.id}`);
    } catch {
      toast('تعذّر الحفظ. حاول مرة أخرى.', 'error');
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة المزارع" title="تسجيل مخلفات جديدة" subtitle="ست خطوات قصيرة. تبقى أنت صاحب القرار: راجع نتيجة التحليل وعدّلها قبل الحفظ." />
      <ol className="grid grid-cols-6 gap-1 mb-6" aria-label="خطوات التسجيل">
        {STEPS.map((s, i) => (
          <li key={s} className="text-center">
            <div className={`h-1.5 rounded-full ${i <= step ? 'bg-olive' : 'bg-line'}`} />
            <div className={`text-[11px] sm:text-xs mt-1.5 font-bold ${i === step ? 'text-olive' : 'text-muted'}`}>{s}</div>
          </li>
        ))}
      </ol>

      <div className="card p-5 lg:p-6">
        {step === 0 && (
          <div>
            <h2 className="font-bold text-lg mb-1">1. صورة المخلفات</h2>
            <p className="text-muted text-sm mb-4">ارفع صورة أو التقطها بالكاميرا، أو جرّب بصورة عينة.</p>
            {image ? (
              <div className="relative">
                <img src={image} alt="صورة المخلفات" className="w-full max-h-80 object-cover rounded-2xl" />
                <button className="absolute top-2 left-2 btn btn-ghost btn-sm" onClick={() => { setImage(null); setAi(null); setSampleMaterial(null); }}><X size={16} />تغيير</button>
                {sampleMaterial && <div className="absolute bottom-2 right-2"><SimBadge>صورة عينة توضيحية (ليست صورة حقيقية)</SimBadge></div>}
              </div>
            ) : (
              <div className="grid sm:grid-cols-3 gap-3">
                <button className="card-soft p-5 flex flex-col items-center gap-2 hover:border-olive" onClick={() => captureRef.current?.click()}><Camera className="text-olive" /><span className="font-bold">تصوير بالهاتف</span><span className="text-xs text-muted">يفتح كاميرا الجهاز</span></button>
                <button className="card-soft p-5 flex flex-col items-center gap-2 hover:border-olive" onClick={() => fileRef.current?.click()}><Upload className="text-olive" /><span className="font-bold">رفع صورة</span><span className="text-xs text-muted">JPG / PNG / HEIC</span></button>
                <button className="card-soft p-5 flex flex-col items-center gap-2 hover:border-olive disabled:opacity-50" disabled={!navigator.mediaDevices?.getUserMedia} onClick={() => setCam(true)}><Video className="text-olive" /><span className="font-bold">كاميرا مباشرة</span><span className="text-xs text-muted">للحاسوب والمتصفحات الداعمة</span></button>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            <input ref={captureRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            {!image && (
              <div className="mt-5">
                <div className="text-sm font-bold mb-2 flex items-center gap-2"><ImageIcon size={15} />صور عينات للتجربة <SimBadge>مولّدة من خامات المشروع</SimBadge></div>
                <div className="grid grid-cols-4 gap-2">
                  {SAMPLES.map((s) => (
                    <button key={s.material} onClick={() => { setImage(s.src); setSampleMaterial(s.material); setAi(null); }} className="rounded-xl overflow-hidden border border-line hover:border-olive text-start">
                      <img src={s.src} alt={s.ar} className="aspect-square object-cover w-full" /><div className="text-[11px] font-bold p-1.5 truncate">{s.ar}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <WebcamModal open={cam} onClose={() => setCam(false)} onCapture={(u) => { setImage(u); setSampleMaterial(null); setAi(null); setCam(false); }} />
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="font-bold text-lg mb-1">2. تصنيف المادة</h2>
            <div className="flex gap-4 items-start">
              <img src={image} alt="" className="w-24 h-24 rounded-2xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                {analyzing && <div className="flex items-center gap-2 text-olive font-bold"><Loader2 className="animate-spin" size={18} />جارٍ التحليل…</div>}
                {ai && ai.source !== 'error' && (
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {ai.source === 'claude' && <Tone tone="olive"><Sparkles size={13} />تحليل ذكاء اصطناعي حقيقي (Claude)</Tone>}
                      {ai.source === 'simulation' && <SimBadge>محاكاة — لا يوجد نموذج ذكاء اصطناعي متصل</SimBadge>}
                      {ai.source === 'sample' && <SimBadge>عينة معروفة النوع</SimBadge>}
                      {typeof ai.confidence === 'number' && <span className="chip bg-white border border-line num">الثقة: {Math.round(ai.confidence * 100)}٪</span>}
                    </div>
                    {ai.notPalm ? <Notice tone="warn">لا يبدو أن الصورة تُظهر مخلفات نخيل. يمكنك اختيار المادة يدويًا إن كانت كذلك.</Notice> : (
                      <p className="text-sm">النتيجة المقترحة: <b>{WASTE_MATERIALS[ai.material]?.ar || '—'}</b></p>
                    )}
                    {ai.evidence && <p className="text-xs text-muted mt-1">{ai.evidence}</p>}
                  </div>
                )}
              </div>
            </div>
            <Notice className="mt-4" tone="info">راجع النتيجة واختر النوع الصحيح. لن يُحفظ شيء قبل تأكيدك في الخطوة الأخيرة.</Notice>
            <div className="grid sm:grid-cols-2 gap-2 mt-4">
              {Object.values(WASTE_MATERIALS).map((m) => (
                <button key={m.id} onClick={() => setMaterial(m.id)} className={`p-3 rounded-2xl border text-start flex gap-3 items-center ${material === m.id ? 'border-olive bg-olive/5 ring-2 ring-olive/15' : 'border-line bg-white'}`}>
                  <img src={m.sample} alt="" className="w-12 h-12 rounded-xl object-cover" />
                  <span><span className="font-bold block">{m.ar}</span><span className="text-xs text-muted ltr">{m.en}</span></span>
                  {material === m.id && <Check className="text-olive ms-auto" size={18} />}
                </button>
              ))}
            </div>
            {!analyzing && <button className="btn btn-ghost btn-sm mt-3" onClick={analyze}><Sparkles size={15} />إعادة التحليل</button>}
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="font-bold text-lg mb-3">3. جودة المخلفات</h2>
            {ai?.quality && ai.source !== 'sample' && <p className="text-sm text-muted mb-3">الاقتراح: {QUALITIES[ai.quality]?.ar}{ai.impurities ? ` — ${ai.impurities}` : ''}</p>}
            <div className="space-y-2">
              {Object.values(QUALITIES).map((q) => (
                <button key={q.id} onClick={() => setQuality(q.id)} className={`w-full p-4 rounded-2xl border text-start flex items-center justify-between ${quality === q.id ? 'border-olive bg-olive/5 ring-2 ring-olive/15' : 'border-line bg-white'}`}>
                  <span><span className="font-bold">{q.ar}</span><span className="text-muted text-sm"> — {q.hint}</span></span>
                  {quality === q.id && <Check className="text-olive" size={18} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="font-bold text-lg mb-3">4. الكمية التقديرية</h2>
            <label className="label" htmlFor="qty">الكمية بالكيلوجرام</label>
            <div className="relative">
              <input id="qty" inputMode="decimal" type="number" min="10" max="50000" step="1" className="input text-xl font-bold num pe-14" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="مثال: 250" />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-bold">كجم</span>
            </div>
            {quantity !== '' && !qtyValid && <p className="text-red-700 text-sm mt-1">أدخل كمية بين 10 و 50,000 كجم.</p>}
            <div className="flex gap-2 mt-3">
              {[100, 250, 400].map((v) => <button key={v} className={`btn btn-sm ${qty === v ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setQuantity(String(v))}><Scale size={14} />{v.toLocaleString('ar-SA-u-nu-latn')} كجم</button>)}
            </div>
            <p className="text-xs text-muted mt-3">الكمية تقديرية عند التسجيل، وتُعتمد الكمية النهائية بالوزن عند الاستلام.</p>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="font-bold text-lg mb-3">5. موقع المزرعة</h2>
            <div className="grid sm:grid-cols-3 gap-2">
              {Object.values(LOCATIONS).map((l) => (
                <button key={l.id} onClick={() => setLocation(l.id)} className={`p-4 rounded-2xl border flex items-center gap-2 font-bold ${location === l.id ? 'border-olive bg-olive/5 ring-2 ring-olive/15' : 'border-line bg-white'}`}>
                  <MapPin size={18} className="text-gold" />{l.ar}<span className="text-xs text-muted font-normal ltr">{l.en}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-muted mt-3">يظهر للشركات الحيّ فقط، ولا يُعرض موقع المزرعة الدقيق.</p>
          </div>
        )}

        {step === 5 && (
          <div>
            <h2 className="font-bold text-lg mb-3">6. نتيجة التحليل والمراجعة</h2>
            <div className="grid sm:grid-cols-[120px,1fr] gap-4">
              <img src={image} alt="" className="w-full sm:w-[120px] h-32 sm:h-[120px] object-cover rounded-2xl" />
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <dt className="text-muted">نوع المادة</dt><dd className="font-bold">{WASTE_MATERIALS[material]?.ar}</dd>
                <dt className="text-muted">الكمية</dt><dd className="font-bold num">{fmtKg(qty)}</dd>
                <dt className="text-muted">الجودة</dt><dd className="font-bold">{QUALITIES[quality]?.ar}</dd>
                <dt className="text-muted">الموقع</dt><dd className="font-bold">{LOCATIONS[location]?.ar}</dd>
                <dt className="text-muted">مصدر التصنيف</dt><dd className="font-bold">{ai?.source === 'claude' ? 'ذكاء اصطناعي (Claude)' : ai?.source === 'sample' ? 'عينة' : 'محاكاة + تأكيد المزارع'}</dd>
              </dl>
            </div>
            <div className="mt-4 p-4 rounded-2xl bg-gold/10 border border-gold/30">
              <div className="font-bold text-[#6e5129]">المكافأة التقديرية: <span className="num text-xl">{points.toLocaleString('ar-SA-u-nu-latn')}</span> نقطة</div>
              <div className="text-xs text-[#6e5129]/80 mt-1">{POINTS_RULE}</div>
            </div>
            <div className="mt-4">
              <div className="font-bold mb-2">المنتجات الموصى بها</div>
              <div className="space-y-2">
                {recs.map((r) => (
                  <div key={r.product.code} className="flex items-center gap-3 p-2 rounded-xl border border-line bg-white">
                    <img src={r.product.image} alt="" className="w-16 h-11 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0"><div className="font-bold text-sm">{r.product.name}</div><div className="text-xs text-muted">{r.status.ar}</div></div>
                    <span className="chip bg-olive/10 text-olive num">{r.score}/100</span>
                  </div>
                ))}
              </div>
            </div>
            <label className="flex items-start gap-3 mt-5 p-3 rounded-2xl border border-line bg-sand-soft cursor-pointer">
              <input type="checkbox" className="mt-1 w-5 h-5 accent-[#3D4A26]" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
              <span className="text-sm">أؤكد أن نوع المادة والجودة والكمية صحيحة وفق معرفتي، وأن الكمية ستُعتمد بالوزن عند الاستلام.</span>
            </label>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t border-line">
          {step > 0 ? <button className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}><ChevronRight size={18} />السابق</button> : <Link to="/farmer" className="btn btn-ghost">إلغاء</Link>}
          {step < 5 ? (
            <button className="btn btn-primary" disabled={!canNext || analyzing} onClick={() => setStep((s) => s + 1)}>التالي<ChevronLeft size={18} /></button>
          ) : (
            <button className="btn btn-primary" disabled={!confirmed || saving} onClick={save}>{saving ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}حفظ السجل</button>
          )}
        </div>
        {!canNext && step === 0 && <p className="text-xs text-muted mt-2 flex items-center gap-1"><CircleAlert size={13} />اختر صورة للمتابعة.</p>}
      </div>
    </div>
  );
}
