import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Camera, Upload, Image as ImageIcon, Sparkles, Loader2, Check, ChevronRight, ChevronLeft, MapPin, Scale, Video, X, CircleCheck, Recycle, Plus, Sprout } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { WASTE_MATERIALS, WASTE_TYPES_ORDER, QUALITIES, LOCATIONS, fmtKg } from '../../data/catalog';
import { classify, fileToCompressedDataURL, thumbnail } from '../../lib/classify';
import { estimatePoints } from '../../lib/recommend';
import { PageHeader, SimBadge, Notice, Tone } from '../../components/ui';
import { ListingBadge } from '../../components/status';
import WebcamModal from '../../components/WebcamModal';
import { fmtDate } from '../../lib/files';

const STEPS = ['الصورة', 'النوع', 'الكمية', 'الجودة', 'الموقع', 'المراجعة'];
const SAMPLES = ['fronds', 'midribs', 'fibre', 'pruning'].map((id) => ({ material: id, src: WASTE_MATERIALS[id].sample, ar: WASTE_MATERIALS[id].ar }));
const QUICK = [50, 100, 250, 500, 1000];

function Choice({ active, onClick, children, testid }) {
  return (
    <button type="button" data-testid={testid} onClick={onClick} aria-pressed={active}
      className={`p-3.5 rounded-2xl border text-start flex gap-3 items-center w-full ${active ? 'border-olive bg-olive/5 ring-2 ring-olive/15' : 'border-line bg-white hover:border-olive/50'}`}>
      {children}{active && <Check className="text-olive ms-auto shrink-0" size={18} />}
    </button>
  );
}

export default function RegisterWaste() {
  const { actions, toast, derived } = useApp();
  const fp = derived.farmerProfile;
  const [step, setStep] = useState(0);
  const [image, setImage] = useState(null);
  const [sampleMaterial, setSampleMaterial] = useState(null);
  const [ai, setAi] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [material, setMaterial] = useState(null);
  const [quality, setQuality] = useState(null);
  const [quantity, setQuantity] = useState('');
  const farms = derived.farms.length ? derived.farms : [{ ...fp, id: '', name: fp.farmName }];
  const [farmId, setFarmId] = useState(derived.primaryFarm?.id || farms[0].id);
  const farm = farms.find((f) => f.id === farmId) || farms[0];
  const [district, setDistrict] = useState(farm.district || 'oyoun');
  const [districtText, setDistrictText] = useState(farm.districtText || '');
  const pickFarm = (f) => { setFarmId(f.id); setDistrict(f.district || 'oyoun'); setDistrictText(f.districtText || ''); setEditLoc(false); };
  const [editLoc, setEditLoc] = useState(false);
  const [cam, setCam] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null);
  const fileRef = useRef(null);
  const captureRef = useRef(null);
  const today = new Date().toISOString();

  const reset = () => {
    setStep(0); setImage(null); setSampleMaterial(null); setAi(null); setMaterial(null); setQuality(null); setQuantity('');
    setDistrict(farm.district || 'oyoun'); setDistrictText(farm.districtText || ''); setEditLoc(false); setSaved(null); setSaving(false);
  };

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
      if (r.material && !material) setMaterial(r.material);
      if (r.quality && !quality) setQuality(r.quality);
    } catch { setAi({ source: 'error' }); } finally { setAnalyzing(false); }
  };
  useEffect(() => { if (step === 1 && image && !ai && !analyzing) analyze(); /* eslint-disable-next-line */ }, [step]);

  const qty = Number(quantity);
  const qtyValid = Number.isFinite(qty) && qty >= 10 && qty <= 50000;
  const locValid = district !== 'other' || districtText.trim().length > 1;
  const canNext = [Boolean(image), Boolean(material), qtyValid, Boolean(quality), locValid, true][step];
  const placeLabel = district === 'other' ? districtText : LOCATIONS[district]?.ar;
  const points = material && quality && qtyValid ? estimatePoints(material, qty, quality) : 0;

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const thumb = sampleMaterial ? image : await thumbnail(image, 520);
      const l = actions.addListing({
        material, quality, quantity: qty, farmId: farm.id || undefined, district, districtText: district === 'other' ? districtText.trim() : '',
        image: thumb, sample: Boolean(sampleMaterial), ai: { source: ai?.source, suggested: ai?.material, confidence: ai?.confidence },
      });
      setSaved(l);
      toast(`تم تسجيل المخلفات برقم ${l.id} — أصبحت ظاهرة للشركة المصنّعة`);
    } catch {
      toast('تعذّر الحفظ (قد تكون مساحة التخزين ممتلئة). حاول بصورة أصغر.', 'error');
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <div className="max-w-2xl mx-auto px-4 lg:px-6 py-10">
        <div className="card p-6 text-center" data-testid="register-success">
          <CircleCheck className="mx-auto text-olive" size={48} />
          <h1 className="text-2xl font-extrabold text-olive-deep mt-3">تم تسجيل المخلفات بنجاح</h1>
          <div className="mt-3 inline-flex items-center gap-2"><span className="text-muted text-sm">رقم الإدراج</span><code className="ltr font-extrabold text-lg" data-testid="listing-id">{saved.id}</code></div>
          <div className="mt-2"><ListingBadge status="new" /></div>
          <div className="flex items-center gap-3 mt-5 text-start card-soft p-3">
            <img src={saved.image} alt="" className="w-16 h-16 rounded-xl object-cover" />
            <div className="text-sm"><b>{WASTE_MATERIALS[saved.material].ar}</b> · <span className="num">{fmtKg(saved.quantity)}</span> · {QUALITIES[saved.quality].ar}<div className="text-muted text-xs">{placeLabel} · {fmtDate(saved.createdAt)}</div></div>
          </div>
          <Notice className="mt-4 text-start">الإدراج ظاهر الآن للجهات في «المخلفات المتاحة». التسجيل لا يعني التوريد أو إعادة التدوير؛ تُحتسب الكمية ونقاط المكافأة فقط بعد اكتمال توريد مؤكَّد بالوزن.</Notice>
          <div className="grid sm:grid-cols-2 gap-2 mt-5">
            <Link to="/farmer/waste" className="btn btn-primary"><Recycle size={18} />عرض في مخلفاتي</Link>
            <button className="btn btn-ghost" onClick={reset}><Plus size={18} />تسجيل دفعة أخرى</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة المزارع" title="تسجيل المخلفات الزراعية" />
      <ol className="grid grid-cols-6 gap-1 mb-5" aria-label="خطوات التسجيل">
        {STEPS.map((s, i) => (
          <li key={s} className="text-center" aria-current={i === step ? 'step' : undefined}>
            <div className={`h-1.5 rounded-full ${i <= step ? 'bg-olive' : 'bg-line'}`} />
            <div className={`text-[11px] sm:text-xs mt-1.5 font-bold ${i === step ? 'text-olive' : 'text-muted'}`}><span className="num">{i + 1}</span>. {s}</div>
          </li>
        ))}
      </ol>

      <div className="card p-5 lg:p-6">
        {step === 0 && (
          <div>
            <h2 className="font-bold text-lg mb-1">صورة المخلفات</h2>
            <p className="text-muted text-sm mb-4">صوّر المخلفات بالكاميرا أو ارفع صورة. تظهر الصورة للجهات في سوق المخلفات.</p>
            {image ? (
              <div className="relative">
                <img src={image} alt="صورة المخلفات" className="w-full max-h-80 object-cover rounded-2xl" />
                <button className="absolute top-2 left-2 btn btn-ghost btn-sm" onClick={() => { setImage(null); setAi(null); setSampleMaterial(null); setMaterial(null); setQuality(null); }}><X size={16} />تغيير</button>
                {sampleMaterial && <div className="absolute bottom-2 right-2 bg-white rounded-full"><SimBadge>صورة عينة توضيحية</SimBadge></div>}
              </div>
            ) : (
              <div className="grid sm:grid-cols-3 gap-3">
                <button className="card-soft p-5 flex flex-col items-center gap-2 hover:border-olive" onClick={() => captureRef.current?.click()}><Camera className="text-olive" /><span className="font-bold">تصوير بالكاميرا</span><span className="text-xs text-muted">كاميرا الهاتف</span></button>
                <button className="card-soft p-5 flex flex-col items-center gap-2 hover:border-olive" onClick={() => fileRef.current?.click()}><Upload className="text-olive" /><span className="font-bold">رفع صورة</span><span className="text-xs text-muted">JPG / PNG / HEIC</span></button>
                <button className="card-soft p-5 flex flex-col items-center gap-2 hover:border-olive disabled:opacity-50" disabled={!navigator.mediaDevices?.getUserMedia} onClick={() => setCam(true)}><Video className="text-olive" /><span className="font-bold">كاميرا مباشرة</span><span className="text-xs text-muted">للحاسوب</span></button>
              </div>
            )}
            <input ref={fileRef} data-testid="file-input" type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            <input ref={captureRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            {!image && (
              <div className="mt-5">
                <div className="text-sm font-bold mb-2 flex items-center gap-2"><ImageIcon size={15} />أو اختر صورة عينة للتجربة</div>
                <div className="grid grid-cols-4 gap-2">
                  {SAMPLES.map((s) => (
                    <button key={s.material} data-testid={`sample-${s.material}`} onClick={() => { setImage(s.src); setSampleMaterial(s.material); setAi(null); }} className="rounded-xl overflow-hidden border border-line hover:border-olive text-start">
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
            <h2 className="font-bold text-lg mb-3">نوع المخلفات</h2>
            <div className="flex gap-3 items-start mb-4 card-soft p-3">
              <img src={image} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
              <div className="text-sm min-w-0">
                {analyzing && <div className="flex items-center gap-2 text-olive font-bold"><Loader2 className="animate-spin" size={16} />جارٍ اقتراح النوع…</div>}
                {ai && ai.source !== 'error' && (
                  <>
                    <div className="flex flex-wrap gap-1.5 mb-1">
                      {ai.source === 'claude' && <Tone tone="olive"><Sparkles size={13} />اقتراح ذكاء اصطناعي (Claude)</Tone>}
                      {ai.source === 'simulation' && <SimBadge>اقتراح بالمحاكاة — لا يوجد نموذج ذكاء اصطناعي متصل</SimBadge>}
                      {ai.source === 'sample' && <SimBadge>عينة معروفة النوع</SimBadge>}
                    </div>
                    {ai.notPalm ? <span>لا تبدو الصورة لمخلفات نخيل — اختر النوع يدويًا.</span> : <span>الاقتراح: <b>{WASTE_MATERIALS[ai.material]?.ar || '—'}</b>. تأكد واختر النوع الصحيح.</span>}
                  </>
                )}
                {ai?.source === 'error' && <span>تعذّر الاقتراح. اختر النوع يدويًا.</span>}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {WASTE_TYPES_ORDER.map((id) => {
                const m = WASTE_MATERIALS[id];
                return (
                  <Choice key={id} testid={`type-${id}`} active={material === id} onClick={() => setMaterial(id)}>
                    <img src={m.sample} alt="" className="w-11 h-11 rounded-xl object-cover" />
                    <span><span className="font-bold block">{m.ar}</span><span className="text-xs text-muted ltr">{m.en}</span></span>
                  </Choice>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="font-bold text-lg mb-3">الكمية</h2>
            <label className="label" htmlFor="qty">الكمية التقديرية بالكيلوجرام</label>
            <div className="relative">
              <input id="qty" inputMode="decimal" type="number" min="10" max="50000" step="1" className="input text-xl font-bold num pe-14" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="مثال: 250" />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-bold">كجم</span>
            </div>
            {quantity !== '' && !qtyValid && <p className="text-red-700 text-sm mt-1">أدخل كمية بين 10 و 50,000 كجم.</p>}
            <div className="flex flex-wrap gap-2 mt-3">
              {QUICK.map((v) => <button key={v} type="button" className={`btn btn-sm ${qty === v ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setQuantity(String(v))}><Scale size={14} /><span className="num">{v.toLocaleString('ar-SA-u-nu-latn')}</span> كجم</button>)}
            </div>
            <p className="text-xs text-muted mt-3">تُعتمد الكمية النهائية بالوزن عند استلام الجهة.</p>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="font-bold text-lg mb-3">الجودة</h2>
            <div className="space-y-2">
              {Object.values(QUALITIES).map((q) => (
                <Choice key={q.id} testid={`quality-${q.id}`} active={quality === q.id} onClick={() => setQuality(q.id)}>
                  <span><span className="font-bold">{q.ar}</span><span className="text-muted text-sm"> — {q.hint}</span></span>
                </Choice>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="font-bold text-lg mb-1">المزرعة والموقع</h2>
            <p className="text-sm text-muted mb-3">اختر المزرعة التي جُمعت منها المخلفات.</p>
            <div className="grid sm:grid-cols-2 gap-2 mb-3" role="radiogroup" aria-label="اختر المزرعة" data-testid="farm-select">
              {farms.map((f) => (
                <Choice key={f.id || 'p'} active={f.id === farm.id} onClick={() => pickFarm(f)} testid={`farm-opt-${f.id}`}>
                  <span className="w-9 h-9 rounded-xl border border-gold text-gold grid place-items-center shrink-0"><Sprout size={18} /></span>
                  <span className="min-w-0"><span className="block font-bold truncate">{f.name}</span><span className="block text-xs text-muted">{f.district === 'other' ? f.districtText : LOCATIONS[f.district]?.ar}</span></span>
                </Choice>
              ))}
            </div>
            <Link to="/farmer/farms" className="text-xs font-bold text-olive underline inline-flex items-center gap-1 mb-3"><Plus size={13} />إضافة مزرعة جديدة</Link>
            <div className="card-soft p-4 flex items-start gap-3">
              <MapPin className="text-gold shrink-0 mt-0.5" size={20} />
              <div className="flex-1 text-sm">
                <div className="font-bold">{farm.name}</div>
                <div className="text-muted">{placeLabel}، {farm.city || fp.city} — {farm.region || fp.region}</div>
              </div>
              {!editLoc && <button className="btn btn-ghost btn-sm" onClick={() => setEditLoc(true)}>تعديل</button>}
            </div>
            {editLoc && (
              <div className="mt-3 grid sm:grid-cols-2 gap-3">
                <div><label className="label" htmlFor="rl-d">الحي</label>
                  <select id="rl-d" className="input" value={district} onChange={(e) => setDistrict(e.target.value)}>{Object.values(LOCATIONS).map((l) => <option key={l.id} value={l.id}>{l.ar}</option>)}</select></div>
                {district === 'other' && <div><label className="label" htmlFor="rl-t">اسم الحي</label><input id="rl-t" className="input" value={districtText} onChange={(e) => setDistrictText(e.target.value)} /></div>}
              </div>
            )}
            <p className="text-xs text-muted mt-3">يُستخدم موقع المزرعة المختارة تلقائيًا. يظهر للجهات الحيّ فقط دون الموقع الدقيق أو بياناتك الشخصية.</p>
          </div>
        )}

        {step === 5 && (
          <div>
            <h2 className="font-bold text-lg mb-3">مراجعة الإدراج</h2>
            <div className="grid sm:grid-cols-[160px,1fr] gap-4">
              <img src={image} alt="صورة المخلفات" className="w-full sm:w-[160px] h-40 object-cover rounded-2xl" />
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm" data-testid="review">
                <dt className="text-muted">نوع المخلفات</dt><dd className="font-bold">{WASTE_MATERIALS[material]?.ar}</dd>
                <dt className="text-muted">الكمية</dt><dd className="font-bold num">{fmtKg(qty)}</dd>
                <dt className="text-muted">الجودة</dt><dd className="font-bold">{QUALITIES[quality]?.ar}</dd>
                <dt className="text-muted">المزرعة</dt><dd className="font-bold">{farm.name}</dd>
                <dt className="text-muted">الموقع</dt><dd className="font-bold">{placeLabel}، {farm.city || fp.city}</dd>
                <dt className="text-muted">تاريخ التسجيل</dt><dd className="font-bold">{fmtDate(today)}</dd>
              </dl>
            </div>
            <Notice className="mt-4">المكافأة المحتملة عند اكتمال التوريد: نحو <b className="num">{points.toLocaleString('ar-SA-u-nu-latn')}</b> نقطة (قيمة تجريبية). لا تُضاف أي نقاط عند التسجيل.</Notice>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t border-line">
          {step > 0 ? <button className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}><ChevronRight size={18} />السابق</button> : <Link to="/farmer" className="btn btn-ghost">إلغاء</Link>}
          {step < 5 ? (
            <button className="btn btn-primary" data-testid="next" disabled={!canNext || (step === 1 && analyzing && !material)} onClick={() => setStep((s) => s + 1)}>التالي<ChevronLeft size={18} /></button>
          ) : (
            <button className="btn btn-primary" data-testid="confirm-register" disabled={saving} onClick={save}>{saving ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}تأكيد تسجيل المخلفات</button>
          )}
        </div>
      </div>
    </div>
  );
}
