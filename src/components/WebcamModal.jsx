import { useEffect, useRef, useState } from 'react';
import { Modal, Notice } from './ui';
import { Camera } from 'lucide-react';

export default function WebcamModal({ open, onClose, onCapture }) {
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
