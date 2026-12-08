// Device capability detection for the three viewing modes we distinguish:
//   1. TRUE AR  — WebXR immersive-ar with hit-test (Android Chrome + ARCore),
//                 AR Quick Look (iOS Safari, USDZ) or Google Scene Viewer (Android)
//   2. CAMERA-ONLY PREVIEW — live camera behind a 3D model, NO tracking, NO scale
//   3. STANDARD 3D — orbit / zoom / pan in the browser
export async function detectAR() {
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  let webxr = false;
  try {
    if (navigator.xr?.isSessionSupported) webxr = await navigator.xr.isSessionSupported('immersive-ar');
  } catch { webxr = false; }
  let quickLook = false;
  try {
    const a = document.createElement('a');
    quickLook = Boolean(a.relList?.supports?.('ar'));
  } catch { quickLook = false; }
  const camera = Boolean(navigator.mediaDevices?.getUserMedia);
  const secure = window.isSecureContext;
  let mode = 'none';
  if (webxr) mode = 'webxr';
  else if (quickLook) mode = 'quick-look';
  else if (isAndroid) mode = 'scene-viewer';
  return { isIOS, isAndroid, webxr, quickLook, camera, secure, mode, mobile: isIOS || isAndroid };
}

export const MODE_TEXT = {
  webxr: { title: 'واقع معزز حقيقي متاح', detail: 'WebXR مع تتبّع الأرض (hit-test) — ضع النموذج بمقاسه الحقيقي وحرّكه ودوّره.', tone: 'olive' },
  'quick-look': { title: 'واقع معزز حقيقي متاح', detail: 'AR Quick Look على iOS (ملف USDZ) — تتبّع للأرض وعرض بالمقاس الحقيقي.', tone: 'olive' },
  'scene-viewer': { title: 'واقع معزز عبر Google Scene Viewer', detail: 'يتطلب جهاز Android يدعم ARCore وتطبيق Google. إن لم يتوفر سيظهر لك العرض ثلاثي الأبعاد.', tone: 'gold' },
  none: { title: 'الواقع المعزز غير مدعوم في هذا الجهاز', detail: 'يعمل العرض ثلاثي الأبعاد هنا. لتجربة الواقع المعزز افتح الصفحة على هاتف iPhone (Safari) أو Android يدعم ARCore.', tone: 'muted' },
};
