import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { ArrowRight, ScanLine, Camera, Box, Share2, Download, RotateCcw, Info, CircleAlert, VideoOff, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import { productById, formatDims } from '../data/catalog';
import { detectAR, MODE_TEXT } from '../lib/ar';
import ModelStage, { loadModelViewer } from '../components/ModelStage';
import { downloadBlob, shareOrCopy } from '../lib/files';
import { useApp } from '../state/AppState';
import { Modal, Tone } from '../components/ui';
import QR from '../components/QR';

// ------------------------------------------------------------------
// Camera-only preview: the live camera is drawn BEHIND a transparent 3D view.
// There is NO world tracking, NO floor detection and NO real-world scale. It is
// labelled as such everywhere and never called AR.
// ------------------------------------------------------------------
function CameraPreview({ product, onClose }) {
  const video = useRef(null);
  const mv = useRef(null);
  const [ready, setReady] = useState(false);
  const [err, setErr] = useState(null);
  const [facing, setFacing] = useState('environment');
  const [scale, setScale] = useState(1);
  const [yaw, setYaw] = useState(30);
  const { toast } = useApp();

  useEffect(() => { loadModelViewer().then(() => setReady(true)).catch(() => setErr('تعذّر تحميل محرك العرض.')); }, []);

  useEffect(() => {
    let stream;
    let alive = true;
    (async () => {
      try {
        if (!window.isSecureContext) throw Object.assign(new Error('insecure'), { name: 'SecurityError' });
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
        if (!alive) { stream.getTracks().forEach((t) => t.stop()); return; }
        if (video.current) { video.current.srcObject = stream; await video.current.play().catch(() => {}); }
        setErr(null);
      } catch (e) {
        const m = e?.name === 'NotAllowedError' ? 'تم رفض إذن الكاميرا. يمكنك السماح بها من إعدادات المتصفح.'
          : e?.name === 'NotFoundError' ? 'لا توجد كاميرا متاحة في هذا الجهاز.'
            : e?.name === 'SecurityError' ? 'الكاميرا تتطلب اتصالًا آمنًا (HTTPS).'
              : 'تعذّر تشغيل الكاميرا.';
        setErr(m);
      }
    })();
    return () => { alive = false; stream?.getTracks().forEach((t) => t.stop()); };
  }, [facing]);

  useEffect(() => {
    const el = mv.current; if (!el) return;
    el.cameraOrbit = `${yaw}deg 75deg ${105 / scale}%`;
  }, [yaw, scale, ready]);

  const capture = useCallback(async () => {
    const v = video.current; const el = mv.current;
    if (!el) return;
    try {
      const W = v?.videoWidth || 1280; const H = v?.videoHeight || 720;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d');
      if (v && v.videoWidth) x.drawImage(v, 0, 0, W, H); else { x.fillStyle = '#E5DEC9'; x.fillRect(0, 0, W, H); }
      const blob = await el.toBlob({ mimeType: 'image/png', idealAspect: false });
      const img = await createImageBitmap(blob);
      const r = el.getBoundingClientRect(); const vr = v?.getBoundingClientRect() || r;
      // map the model-viewer box onto the video frame (object-cover)
      const s = Math.max(vr.width / W, vr.height / H);
      const ox = (vr.width - W * s) / 2; const oy = (vr.height - H * s) / 2;
      x.drawImage(img, (r.left - vr.left - ox) / s, (r.top - vr.top - oy) / s, r.width / s, r.height / s);
      x.fillStyle = 'rgba(43,41,34,.72)'; x.fillRect(0, H - 54, W, 54);
      x.fillStyle = '#fff'; x.font = '600 22px Tajawal, sans-serif'; x.textAlign = 'right'; x.direction = 'rtl';
      x.fillText(`مدار الأثر — ${product.name} — معاينة بالكاميرا (ليست بالمقاس الحقيقي)`, W - 20, H - 20);
      const out = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.9));
      const file = new File([out], `${product.id}-camera-preview.jpg`, { type: 'image/jpeg' });
      if (navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: product.name }); return; } catch (e) { if (e?.name === 'AbortError') return; }
      }
      downloadBlob(out, file.name);
      toast('تم حفظ الصورة');
    } catch {
      toast('تعذّر التقاط الصورة', 'error');
    }
  }, [product, toast]);

  return (
    <div className="fixed inset-0 z-50 bg-ink">
      <video ref={video} playsInline muted className="absolute inset-0 w-full h-full object-cover" />
      {err && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center text-white">
          <div><VideoOff className="mx-auto" size={36} /><div className="font-bold mt-2">{err}</div>
            <button className="btn btn-gold mt-4" onClick={onClose}>العودة إلى العرض ثلاثي الأبعاد</button></div>
        </div>
      )}
      {ready && !err && (
        <model-viewer ref={mv} src={product.model} alt={product.name} camera-controls="" touch-action="none" disable-tap=""
          interaction-prompt="none" shadow-intensity="1" environment-image="neutral" exposure="1.1"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: 'transparent', '--poster-color': 'transparent' }} />
      )}
      <div className="absolute top-0 inset-x-0 p-3 flex items-start justify-between gap-2" style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}>
        <button className="btn btn-ghost btn-sm" onClick={onClose}><ArrowRight size={16} />خروج</button>
        <div className="chip bg-gold text-white text-xs max-w-[70%] leading-5"><CircleAlert size={14} className="shrink-0" />معاينة بالكاميرا فقط — ليست واقعًا معززًا: لا تتبّع للأرض ولا مقياس حقيقي</div>
      </div>
      {!err && (
        <div className="absolute bottom-0 inset-x-0 p-3 safe-bottom">
          <div className="mx-auto max-w-md bg-ink/70 backdrop-blur rounded-3xl p-3 text-white">
            <div className="grid grid-cols-5 gap-2">
              <button className="btn btn-ghost btn-sm !px-0" onClick={() => setYaw((y) => y - 30)} aria-label="تدوير"><RotateCcw size={18} /></button>
              <button className="btn btn-ghost btn-sm !px-0" onClick={() => setScale((s) => Math.max(0.4, s / 1.25))} aria-label="تصغير"><ZoomOut size={18} /></button>
              <button className="btn btn-gold !px-0" onClick={capture} aria-label="التقاط صورة"><Camera size={22} /></button>
              <button className="btn btn-ghost btn-sm !px-0" onClick={() => setScale((s) => Math.min(3, s * 1.25))} aria-label="تكبير"><ZoomIn size={18} /></button>
              <button className="btn btn-ghost btn-sm !px-0" onClick={() => setYaw((y) => y + 30)} aria-label="تدوير"><RotateCw size={18} /></button>
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-white/80">
              <button className="underline" onClick={() => { setScale(1); setYaw(30); }}>إعادة الضبط</button>
              <button className="underline" onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}>تبديل الكاميرا</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ARView() {
  const { id } = useParams();
  const nav = useNavigate();
  const p = productById(id);
  const { toast } = useApp();
  const [caps, setCaps] = useState(null);
  const [cam, setCam] = useState(false);
  const [help, setHelp] = useState(false);
  const [arStatus, setArStatus] = useState('not-presenting');
  const onAR = useCallback((s) => {
    setArStatus(s);
    if (s === 'failed') toast('تعذّر بدء الواقع المعزز على هذا الجهاز. جرّب العرض ثلاثي الأبعاد أو المعاينة بالكاميرا.', 'error');
  }, [toast]);

  useEffect(() => { detectAR().then(setCaps); }, []);

  if (!p || !p.available3D) {
    return (
      <div className="min-h-screen grid place-items-center p-6 text-center bg-sand">
        <div><Box className="mx-auto text-gold" size={36} /><h1 className="font-bold text-xl mt-2">{p ? 'النموذج ثلاثي الأبعاد لهذا المنتج قيد الإعداد' : 'المنتج غير موجود'}</h1>
          <Link className="btn btn-primary mt-4" to="/company/products">التصاميم والمنتجات</Link></div>
      </div>
    );
  }
  const mode = caps?.mode || 'none';
  const mt = MODE_TEXT[mode];
  const url = `${window.location.origin}/ar/${p.id}`;

  return (
    <div className="fixed inset-0 flex flex-col bg-sand">
      <header className="flex items-center gap-2 px-3 py-2 bg-white/90 backdrop-blur border-b border-line" style={{ paddingTop: 'max(8px, env(safe-area-inset-top))' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => (window.history.length > 1 ? nav(-1) : nav(`/company/products/${p.id}`))} aria-label="رجوع"><ArrowRight size={17} /></button>
        <div className="min-w-0 flex-1">
          <div className="font-bold text-olive-deep truncate">{p.name}</div>
          <div className="text-xs text-muted num truncate">المقاس الحقيقي: {formatDims(p.dims)}</div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setHelp(true)} aria-label="مساعدة"><Info size={17} /></button>
        <button className="btn btn-ghost btn-sm" onClick={async () => { const r = await shareOrCopy({ title: p.name, text: `شاهد ${p.name} في موقعك`, url }); if (r === 'copied') toast('تم نسخ الرابط'); else if (r === 'failed') toast('تعذّرت المشاركة', 'error'); }} aria-label="مشاركة"><Share2 size={17} /></button>
      </header>

      <div className="relative flex-1 min-h-0 p-2">
        <ModelStage product={p} fill showMaterials={false} onARStatus={onAR} arButton={false} className="h-full" />
      </div>

      <div className="bg-white border-t border-line p-3 safe-bottom">
        <div className="max-w-xl mx-auto">
          {caps ? (
            <div className="flex items-start gap-2 mb-3">
              <Tone tone={mt.tone} className="shrink-0">{mode === 'none' ? 'عرض 3D' : 'AR'}</Tone>
              <div className="text-xs leading-5"><b>{mt.title}.</b> {mt.detail}</div>
            </div>
          ) : <div className="text-xs text-muted mb-3">جارٍ فحص قدرات الجهاز…</div>}
          <div className="grid grid-cols-2 gap-2">
            <button className="btn btn-gold" disabled={!caps || mode === 'none'}
              onClick={() => { const el = document.querySelector('model-viewer'); if (el?.canActivateAR) el.activateAR(); else toast('الواقع المعزز غير متاح في هذا المتصفح. جرّب Safari على iPhone أو Chrome على Android.', 'error'); }}>
              <ScanLine size={18} />اعرض في موقعي
            </button>
            <button className="btn btn-ghost" disabled={!caps?.camera} onClick={() => setCam(true)}>
              <Camera size={18} />معاينة بالكاميرا
            </button>
          </div>
          <div className="text-[11px] text-muted mt-2 leading-5">
            {mode === 'none' && caps && !caps.mobile && <>على الكمبيوتر: امسح الرمز من صفحة المنتج بهاتفك. </>}
            «اعرض في موقعي» = واقع معزز حقيقي بتتبّع الأرض والمقاس الحقيقي (حين يدعمه الجهاز). «معاينة بالكاميرا» = صورة الكاميرا خلف النموذج دون تتبّع أو مقياس.
            {arStatus === 'session-started' && <b className="text-olive"> · جلسة AR نشطة</b>}
          </div>
        </div>
      </div>

      {cam && <CameraPreview product={p} onClose={() => setCam(false)} />}

      <Modal open={help} onClose={() => setHelp(false)} title="أوضاع العرض الثلاثة">
        <div className="space-y-3 text-sm">
          <div className="card p-3"><div className="font-bold flex items-center gap-2"><ScanLine size={16} className="text-gold" />1) واقع معزز حقيقي</div>
            <p className="mt-1">iPhone/iPad (Safari): AR Quick Look بملف USDZ. Android (Chrome + ARCore): WebXR مع hit-test أو Google Scene Viewer. يُوضع النموذج على الأرض <b>بمقاسه الحقيقي</b> (<span className="num">{formatDims(p.dims)}</span>).</p>
            <ul className="list-disc ps-5 mt-1 text-xs text-muted space-y-0.5">
              <li>حرّك الهاتف لمسح الأرض، ثم المس الشاشة لوضع النموذج.</li>
              <li>اسحب بإصبع لتحريكه، ولفّ بإصبعين لتدويره. التكبير مقفل للحفاظ على المقاس الحقيقي.</li>
              <li>لإعادة الضبط: اخرج من الجلسة واضغط «اعرض في موقعي» مجددًا.</li>
              <li>لقطة الشاشة والمشاركة: من أداة النظام داخل Quick Look / Scene Viewer، أو لقطة شاشة الجهاز في WebXR.</li>
            </ul></div>
          <div className="card p-3"><div className="font-bold flex items-center gap-2"><Camera size={16} className="text-gold" />2) معاينة بالكاميرا (ليست AR)</div>
            <p className="mt-1">بديل عندما لا يدعم الجهاز الواقع المعزز: صورة الكاميرا الحية خلف النموذج، دون تتبّع للأرض ودون مقياس حقيقي. يمكن التقاط صورة مركّبة ومشاركتها.</p></div>
          <div className="card p-3"><div className="font-bold flex items-center gap-2"><Box size={16} className="text-gold" />3) عرض ثلاثي الأبعاد</div>
            <p className="mt-1">تدوير وتكبير وتحريك (بإصبعين أو بالزر الأيمن) وملء الشاشة ولقطة شاشة — يعمل على كل الأجهزة.</p></div>
          {caps && <div className="text-xs text-muted ltr text-start">Detected: WebXR AR {String(caps.webxr)} · Quick Look {String(caps.quickLook)} · Android {String(caps.isAndroid)} · iOS {String(caps.isIOS)} · camera {String(caps.camera)} · secure {String(caps.secure)}</div>}
          {caps && !caps.mobile && <div className="flex justify-center pt-2"><QR value={url} size={160} label="افتح على الهاتف" filename={`${p.code}-ar-qr.png`} /></div>}
          <a href={p.usdz} download className="btn btn-ghost btn-sm w-full"><Download size={15} />تنزيل USDZ</a>
          <a href={p.model} download className="btn btn-ghost btn-sm w-full"><Download size={15} />تنزيل GLB</a>
        </div>
      </Modal>
    </div>
  );
}
