import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

export default function QR({ value, size = 180, label, download = true, filename = 'madar-qr.png', onDownload }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, { margin: 1, width: size * 2, color: { dark: '#303B21', light: '#FFFFFF' }, errorCorrectionLevel: 'M' })
      .then((u) => alive && setSrc(u))
      .catch(() => alive && setSrc(''));
    return () => { alive = false; };
  }, [value, size]);
  return (
    <div className="inline-flex flex-col items-center gap-2">
      {src ? <img src={src} width={size} height={size} alt={label || 'رمز QR'} className="rounded-xl border border-line bg-white p-1" /> : <div style={{ width: size, height: size }} className="rounded-xl bg-line/50 pulse-soft" />}
      {label && <div className="text-xs text-muted text-center max-w-[220px]">{label}</div>}
      {download && src && (
        <a href={src} download={filename} onClick={onDownload} className="btn btn-ghost btn-sm" data-testid="qr-download"><Download size={15} />تنزيل QR</a>
      )}
    </div>
  );
}
