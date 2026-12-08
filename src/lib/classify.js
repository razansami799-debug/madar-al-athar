// Image handling + material classification.
// 1) If the server has ANTHROPIC_API_KEY configured, /api/classify returns a
//    REAL vision classification (source: 'claude').
// 2) Otherwise an HONEST on-device SIMULATION runs: a simple colour/texture
//    heuristic (source: 'simulation'). It is labelled as such in the UI and the
//    farmer must confirm or correct the result before saving.

export async function fileToCompressedDataURL(file, max = 1024, quality = 0.8) {
  const bitmap = await loadImage(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(bitmap, 0, 0, w, h);
  return c.toDataURL('image/jpeg', quality);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image_load_failed'));
    if (typeof src === 'string') img.src = src;
    else {
      const url = URL.createObjectURL(src);
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.src = url;
    }
  });
}

export async function thumbnail(dataUrl, max = 480) {
  const img = await loadImage(dataUrl);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.72);
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return [h, mx ? d / mx : 0, mx];
}

export async function simulateClassification(dataUrl) {
  const img = await loadImage(dataUrl);
  const N = 96;
  const c = document.createElement('canvas');
  c.width = N; c.height = N;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, N, N);
  const px = ctx.getImageData(0, 0, N, N).data;
  let green = 0, dark = 0, light = 0, sat = 0, val = 0, gx = 0, gy = 0;
  const lum = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) {
    const [h, s, v] = rgbToHsv(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
    lum[i] = v; sat += s; val += v;
    if (h > 55 && h < 170 && s > 0.12) green++;
    if (v < 0.32) dark++;
    if (v > 0.62 && s < 0.45) light++;
  }
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    gx += Math.abs(lum[y * N + x + 1] - lum[y * N + x - 1]);
    gy += Math.abs(lum[(y + 1) * N + x] - lum[(y - 1) * N + x]);
  }
  const T = N * N;
  const f = { green: green / T, dark: dark / T, light: light / T, sat: sat / T, val: val / T, anisotropy: Math.abs(gx - gy) / (gx + gy + 1e-6), texture: (gx + gy) / T };
  let material = 'pruning';
  let why = 'ألوان مختلطة دون نمط واضح';
  if (f.green > 0.18) { material = 'fronds'; why = 'نسبة واضحة من اللون الأخضر/الزيتوني'; }
  else if (f.anisotropy > 0.18 && f.val > 0.45) { material = 'midribs'; why = 'خطوط طولية متوازية بلون فاتح'; }
  else if (f.dark > 0.25 && f.texture > 0.09) { material = 'fibre'; why = 'نسيج ليفي كثيف داكن'; }
  else if (f.green > 0.08) { material = 'fronds'; why = 'بعض اللون الأخضر'; }
  const quality = f.val > 0.5 && f.dark < 0.35 ? 'excellent' : f.val > 0.38 ? 'good' : 'medium';
  return {
    source: 'simulation', material, quality, confidence: 0.45,
    evidence: `محاكاة تقريبية من ألوان الصورة فقط: ${why}.`, features: f,
  };
}

const MAP = { palm_fronds: 'fronds', palm_midribs: 'midribs', palm_fibre: 'fibre', pruning_residue: 'pruning', not_palm_waste: null };

export async function classify(dataUrl, sampleMaterial) {
  if (sampleMaterial) {
    return { source: 'sample', material: sampleMaterial, quality: 'excellent', confidence: 1, evidence: 'صورة عينة توضيحية معروفة النوع مسبقًا (ليست تحليلًا).' };
  }
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 25000);
    const res = await fetch('/api/classify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ image: dataUrl.split(',')[1], mediaType: 'image/jpeg' }),
    });
    clearTimeout(t);
    if (res.ok) {
      const j = await res.json();
      return {
        source: 'claude', material: MAP[j.material] ?? null, notPalm: j.material === 'not_palm_waste',
        quality: j.quality === 'unknown' ? 'good' : j.quality, confidence: j.confidence,
        evidence: j.visible_evidence, impurities: j.moisture_or_impurities, model: j.model,
      };
    }
  } catch {
    /* network / not deployed: fall through to simulation */
  }
  return simulateClassification(dataUrl);
}

export async function aiStatus() {
  try {
    const res = await fetch('/api/classify', { method: 'GET' });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.includes('json')) return 'unavailable';
    const j = await res.json();
    return j.configured ? 'configured' : 'not_configured';
  } catch {
    return 'unavailable';
  }
}
