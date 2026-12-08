import { downloadBlob } from './files';

// Certificate is drawn on a canvas (the browser shapes Arabic correctly and
// applies RTL), then exported as PNG and embedded in an A4-landscape PDF.

function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

function fontStack(weight, size) {
  const fam = document.documentElement.dataset.madinahFont === 'loaded' ? '"MadinahOfficial", "Tajawal"' : '"Tajawal"';
  return `${weight} ${size}px ${fam}, sans-serif`;
}

export async function drawCertificate(data) {
  const W = 2339, H = 1654; // A4 landscape @ ~200 dpi
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  await document.fonts.ready;
  await Promise.all([document.fonts.load(fontStack(700, 60)), document.fonts.load(fontStack(400, 40))]).catch(() => {});

  x.fillStyle = '#F6F2E9'; x.fillRect(0, 0, W, H);
  // borders
  x.strokeStyle = '#B5894C'; x.lineWidth = 6; x.strokeRect(60, 60, W - 120, H - 120);
  x.strokeStyle = '#3D4A26'; x.lineWidth = 2; x.strokeRect(84, 84, W - 168, H - 168);
  // corner ornaments
  x.fillStyle = '#B5894C';
  for (const [cx, cy] of [[84, 84], [W - 84, 84], [84, H - 84], [W - 84, H - 84]]) {
    x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4); x.fillRect(-14, -14, 28, 28); x.restore();
  }
  const logo = await loadImg('/brand/madar-logo-full.png');
  const lw = 420, lh = lw * logo.height / logo.width;
  x.drawImage(logo, W / 2 - lw / 2, 120, lw, lh);

  x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#303B21';
  x.font = fontStack(800, 74); x.fillText('شهادة استدامة', W / 2, 120 + lh + 90);
  x.font = fontStack(500, 34); x.fillStyle = '#827B6C';
  x.fillText('Sustainability Certificate — Madar Al-Athar', W / 2, 120 + lh + 145);

  let y = 120 + lh + 250;
  x.fillStyle = '#2B2922'; x.font = fontStack(400, 44);
  x.fillText('تشهد منصة مدار الأثر بأن', W / 2, y);
  y += 95; x.font = fontStack(800, 78); x.fillStyle = '#3D4A26';
  x.fillText(data.name, W / 2, y);
  y += 75; x.font = fontStack(500, 40); x.fillStyle = '#2B2922';
  x.fillText(data.location, W / 2, y);
  y += 95; x.font = fontStack(400, 44);
  x.fillText(`قد ورّد ${data.kgText} من مخلفات النخيل الموثّقة بالاستلام والوزن`, W / 2, y);
  y += 70; x.font = fontStack(400, 38); x.fillStyle = '#827B6C';
  x.fillText(data.contribution, W / 2, y);

  // footer fields
  const fy = H - 230;
  x.strokeStyle = '#E5DEC9'; x.lineWidth = 2; x.beginPath(); x.moveTo(260, fy - 70); x.lineTo(W - 260, fy - 70); x.stroke();
  x.font = fontStack(700, 34); x.fillStyle = '#3D4A26';
  x.fillText('رقم الشهادة', W - 520, fy); x.fillText('تاريخ الإصدار', W / 2, fy); x.fillText('حالة البيانات', 520, fy);
  x.font = fontStack(500, 34); x.fillStyle = '#2B2922';
  x.save(); x.direction = 'ltr'; x.fillText(data.ref, W - 520, fy + 55); x.restore();
  x.fillText(data.date, W / 2, fy + 55);
  x.fillText(data.status, 520, fy + 55);
  x.font = fontStack(400, 24); x.fillStyle = '#827B6C';
  x.fillText('وثيقة عرض تجريبية (MVP). تستند الكميات إلى توريدات مؤكَّدة داخل المنصة فقط، والأثر البيئي تقدير إرشادي.', W / 2, H - 110);
  return c;
}

export async function downloadCertificatePDF(data) {
  const canvas = await drawCertificate(data);
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  pdf.setProperties({ title: `Madar Al-Athar Sustainability Certificate ${data.ref}`, creator: 'Madar Al-Athar MVP' });
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 297, 210);
  pdf.save(`Madar-Al-Athar-Certificate-${data.ref}.pdf`);
}

export async function downloadCertificatePNG(data) {
  const canvas = await drawCertificate(data);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  downloadBlob(blob, `Madar-Al-Athar-Certificate-${data.ref}.png`);
}

export async function certificatePreview(data) {
  const canvas = await drawCertificate(data);
  return canvas.toDataURL('image/jpeg', 0.8);
}
