import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Maximize2, Minimize2, Camera, Pause, Play, ScanLine, CircleAlert, Layers, Loader2, Eye } from 'lucide-react';
import { downloadBlob } from '../lib/files';
import { MATERIAL_INFO } from '../data/materials';

// Preset viewing angles (theta = around, phi = from the zenith; radius % of the framed distance)
export const VIEW_PRESETS = [
  { id: 'persp', ar: 'منظور', orbit: '45deg 70deg auto', fov: 'auto' },
  { id: 'front', ar: 'أمامي', orbit: '0deg 88deg auto', fov: 'auto' },
  { id: 'side', ar: 'جانبي', orbit: '90deg 88deg auto', fov: 'auto' },
  { id: 'back', ar: 'خلفي', orbit: '180deg 80deg auto', fov: 'auto' },
  { id: 'top', ar: 'علوي', orbit: '0deg 0.5deg auto', fov: 'auto' },
  { id: 'below', ar: 'من الأسفل', orbit: '30deg 128deg 55%', fov: 'auto' },
  { id: 'close', ar: 'تفاصيل قريبة', orbit: '35deg 78deg 45%', fov: '20deg' },
];

let mvPromise = null;
export function loadModelViewer() {
  if (!mvPromise) mvPromise = import('@google/model-viewer');
  return mvPromise;
}

/**
 * Real-time 3D viewer (Google model-viewer, three.js inside) with native AR.
 * ar-scale="fixed" keeps the model at its true metric size in AR.
 */
export default function ModelStage({ product, height = 520, onARStatus, showMaterials = true, autoRotateDefault = true, className = '', arButton = true, fill = false }) {
  const wrap = useRef(null);
  const mv = useRef(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [rotate, setRotate] = useState(autoRotateDefault);
  const [full, setFull] = useState(false);
  const [canAR, setCanAR] = useState(false);
  const [mats, setMats] = useState([]);
  const [activeMat, setActiveMat] = useState(null);
  const [arState, setArState] = useState('not-presenting');
  const [view, setView] = useState('persp');

  useEffect(() => {
    let alive = true;
    loadModelViewer().then(() => alive && setReady(true)).catch(() => alive && setError('تعذّر تحميل محرك العرض ثلاثي الأبعاد.'));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const el = mv.current;
    if (!el || !ready) return;
    setLoaded(false); setProgress(0); setError(null); setMats([]); setActiveMat(null);
    const onProgress = (e) => setProgress(e.detail.totalProgress || 0);
    const onLoad = () => {
      setLoaded(true);
      setCanAR(Boolean(el.canActivateAR));
      try {
        const list = (el.model?.materials || []).map((m, i) => ({ i, name: m.name }));
        const seen = new Set();
        setMats(list.filter((m) => { const k = m.name.replace(/\.\d+$/, ''); if (seen.has(k)) return false; seen.add(k); return true; }));
      } catch { setMats([]); }
    };
    const onError = () => setError('تعذّر تحميل ملف النموذج. تحقّق من الاتصال ثم أعد المحاولة.');
    const onAR = (e) => { setArState(e.detail.status); onARStatus?.(e.detail.status); };
    el.addEventListener('progress', onProgress);
    el.addEventListener('load', onLoad);
    el.addEventListener('error', onError);
    el.addEventListener('ar-status', onAR);
    return () => {
      el.removeEventListener('progress', onProgress);
      el.removeEventListener('load', onLoad);
      el.removeEventListener('error', onError);
      el.removeEventListener('ar-status', onAR);
    };
  }, [ready, product?.model, onARStatus]);

  useEffect(() => {
    const onFs = () => setFull(document.fullscreenElement === wrap.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const reset = useCallback(() => {
    const el = mv.current; if (!el) return;
    el.cameraOrbit = '45deg 70deg auto';
    el.cameraTarget = 'auto auto auto';
    el.fieldOfView = 'auto';
    el.jumpCameraToGoal?.();
    setView('persp');
  }, []);

  const goView = useCallback((v) => {
    const el = mv.current; if (!el) return;
    setRotate(false);
    el.cameraTarget = 'auto auto auto';
    el.cameraOrbit = v.orbit;
    el.fieldOfView = v.fov;
    setView(v.id);
  }, []);

  const toggleFull = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await wrap.current?.requestFullscreen?.();
    } catch { /* fullscreen not allowed (iOS Safari): ignore */ }
  }, []);

  const shot = useCallback(async () => {
    const el = mv.current; if (!el) return;
    const blob = await el.toBlob({ mimeType: 'image/png', idealAspect: false });
    downloadBlob(blob, `${product.id}-3d-view.png`);
  }, [product]);

  const highlight = useCallback((m) => {
    const el = mv.current; if (!el?.model) return;
    const next = activeMat === m.name ? null : m.name;
    el.model.materials.forEach((mat) => {
      const on = next && mat.name.replace(/\.\d+$/, '') === next.replace(/\.\d+$/, '');
      try { mat.setEmissiveFactor(on ? [0.42, 0.30, 0.08] : [0, 0, 0]); } catch { /* ignore */ }
    });
    setActiveMat(next);
  }, [activeMat]);

  if (!product?.model) {
    return (
      <div className={`card-soft grid place-items-center text-center p-8 ${className}`} style={{ height }}>
        <div><Layers className="mx-auto text-gold" /><div className="font-bold mt-2">النموذج ثلاثي الأبعاد قيد الإعداد</div><p className="text-muted text-sm">سيظهر هنا بعد اكتمال تصدير الملف.</p></div>
      </div>
    );
  }

  const info = activeMat ? MATERIAL_INFO[activeMat.replace(/\.\d+$/, '')] : null;

  return (
    <div className={className}>
      <div ref={wrap} className={`relative overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-white to-sand-soft ${full ? 'rounded-none' : ''}`} style={{ height: full ? '100vh' : fill ? '100%' : height }}>
        {ready && (
          <model-viewer
            ref={mv}
            src={product.model}
            ios-src={product.usdz || undefined}
            alt={`نموذج ثلاثي الأبعاد: ${product.name}`}
            camera-controls=""
            touch-action="pan-y"
            {...(rotate ? { 'auto-rotate': '' } : {})}
            auto-rotate-delay="1500"
            rotation-per-second="18deg"
            camera-orbit="45deg 70deg auto"
            min-camera-orbit="auto 0deg auto"
            max-camera-orbit="auto 140deg auto"
            min-field-of-view="12deg"
            shadow-intensity="1"
            shadow-softness="0.8"
            exposure="1.05"
            tone-mapping="aces"
            environment-image="neutral"
            interaction-prompt="none"
            ar=""
            ar-modes="webxr scene-viewer quick-look"
            ar-scale="fixed"
            ar-placement="floor"
            xr-environment=""
            loading="eager"
            style={{ width: '100%', height: '100%' }}
          >
            <button slot="ar-button" className="hidden" aria-hidden="true" tabIndex={-1} />
            {arState === 'session-started' && (
              <div slot="default" className="absolute top-4 inset-x-4 text-center"><span className="chip bg-ink/75 text-white">حرّك الهاتف ببطء لمسح الأرض، ثم المس لوضع النموذج</span></div>
            )}
            {arState === 'object-placed' && (
              <div slot="default" className="absolute top-4 inset-x-4 text-center"><span className="chip bg-olive/90 text-white">اسحب لتحريك النموذج · لفّ بإصبعين للتدوير · المقاس حقيقي</span></div>
            )}
          </model-viewer>
        )}

        {!loaded && !error && (
          <div className="absolute inset-0 grid place-items-center pointer-events-none">
            <div className="text-center">
              <Loader2 className="mx-auto animate-spin text-olive" />
              <div className="mt-2 text-sm text-muted">جارٍ تحميل النموذج… <span className="num">{Math.round(progress * 100)}٪</span></div>
              <div className="mt-2 h-1.5 w-48 bg-line rounded-full overflow-hidden mx-auto"><div className="h-full bg-olive transition-all" style={{ width: `${progress * 100}%` }} /></div>
            </div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 grid place-items-center bg-sand-soft/90 p-6 text-center">
            <div><CircleAlert className="mx-auto text-red-700" /><div className="font-bold mt-2">{error}</div>
              <button className="btn btn-primary btn-sm mt-3" onClick={() => { setError(null); const el = mv.current; if (el) { const s = el.src; el.src = ''; requestAnimationFrame(() => { el.src = s; }); } }}>إعادة المحاولة</button></div>
          </div>
        )}

        <div className="absolute top-3 right-3 flex flex-col gap-2 no-print">
          <button className="btn btn-ghost btn-sm !px-2.5 shadow-sm" onClick={() => setRotate((r) => !r)} aria-label={rotate ? 'إيقاف الدوران التلقائي' : 'تشغيل الدوران التلقائي'} title="الدوران التلقائي">{rotate ? <Pause size={17} /> : <Play size={17} />}</button>
          <button className="btn btn-ghost btn-sm !px-2.5 shadow-sm" onClick={reset} aria-label="إعادة ضبط الكاميرا" title="إعادة ضبط الكاميرا"><RotateCcw size={17} /></button>
          <button className="btn btn-ghost btn-sm !px-2.5 shadow-sm" onClick={toggleFull} aria-label="ملء الشاشة" title="ملء الشاشة">{full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button>
          <button className="btn btn-ghost btn-sm !px-2.5 shadow-sm" onClick={shot} disabled={!loaded} aria-label="لقطة شاشة للعرض" title="لقطة شاشة"><Camera size={17} /></button>
        </div>
        {loaded && (
          <div className="absolute top-3 left-3 right-16 flex gap-1.5 overflow-x-auto no-print" role="toolbar" aria-label="زوايا العرض">
            <span className="chip bg-white/90 border border-line text-xs shrink-0"><Eye size={13} />زوايا العرض</span>
            {VIEW_PRESETS.map((v) => (
              <button key={v.id} onClick={() => goView(v)} aria-pressed={view === v.id}
                className={`chip text-xs shrink-0 border shadow-sm ${view === v.id ? 'bg-olive text-white border-olive' : 'bg-white/95 border-line'}`}>{v.ar}</button>
            ))}
          </div>
        )}
        {product.dims && (
          <div className="absolute bottom-3 right-3 chip bg-white/90 border border-line text-ink num">المقاس الحقيقي: {product.dims[0].toFixed(2)} × {product.dims[1].toFixed(2)} × {product.dims[2].toFixed(2)} م</div>
        )}
        {arButton && loaded && canAR && (
          <button className="absolute bottom-3 left-3 btn btn-gold shadow-lg" onClick={() => mv.current?.activateAR()}>
            <ScanLine size={18} />اعرض في موقعي
          </button>
        )}
      </div>

      {showMaterials && mats.length > 0 && (
        <div className="mt-3">
          <div className="text-sm font-bold text-olive-deep mb-2 flex items-center gap-2"><Layers size={15} />معاينة المواد في النموذج <span className="text-muted font-normal">(اضغط لإبراز المادة)</span></div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {mats.map((m) => {
              const k = m.name.replace(/\.\d+$/, '');
              const mi = MATERIAL_INFO[k];
              return (
                <button key={m.name} onClick={() => highlight(m)}
                  className={`shrink-0 flex items-center gap-2 rounded-xl border px-2 py-1.5 bg-white text-xs font-bold ${activeMat === m.name ? 'border-gold ring-2 ring-gold/30' : 'border-line'}`}>
                  {mi?.img ? <img src={mi.img} alt="" className="w-8 h-8 rounded-lg object-cover" /> : <span className="w-8 h-8 rounded-lg" style={{ background: mi?.color || '#ddd' }} />}
                  <span className="max-w-[140px] truncate">{mi?.ar || k.replace(/^M_/, '').replace(/_/g, ' ')}</span>
                </button>
              );
            })}
          </div>
          {info && (
            <div className="card-soft p-3 mt-2 text-sm flex gap-3">
              {info.img && <img src={info.img} alt="" className="w-16 h-16 rounded-xl object-cover" />}
              <div><div className="font-bold">{info.ar} <span className="text-muted font-normal ltr">— {info.en}</span></div>{info.process && <div className="text-muted mt-1">{info.process}</div>}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
