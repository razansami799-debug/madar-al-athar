import { useEffect, useRef, useState } from 'react';
import { LocateFixed, MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Click-to-place farm location (OpenStreetMap tiles via Leaflet). If the map
// cannot load (offline / blocked tiles) the numeric coordinate fields still work.
export default function MapPicker({ value, center, onChange }) {
  const box = useRef(null);
  const map = useRef(null);
  const marker = useRef(null);
  const cb = useRef(onChange);
  cb.current = onChange;
  const [err, setErr] = useState('');
  const [geoBusy, setGeoBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    let timer;
    import('leaflet').then((mod) => {
      const L = mod.default || mod;
      if (!alive || !box.current || map.current) return;
      const start = value?.lat ? [value.lat, value.lng] : [center.lat, center.lng];
      const m = L.map(box.current, { zoomControl: true, attributionControl: true, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false }).setView(start, value?.lat ? 14 : 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
      const mk = L.circleMarker(start, { radius: 9, color: '#3D4A26', weight: 3, fillColor: '#B5894C', fillOpacity: 0.9 });
      if (value?.lat) mk.addTo(m);
      m.on('click', (e) => {
        mk.setLatLng(e.latlng);
        if (!m.hasLayer(mk)) mk.addTo(m);
        cb.current({ lat: +e.latlng.lat.toFixed(5), lng: +e.latlng.lng.toFixed(5) });
      });
      map.current = m; marker.current = mk;
      timer = setTimeout(() => { if (map.current === m) m.invalidateSize({ animate: false }); }, 50);
    }).catch(() => setErr('تعذّر تحميل الخريطة. يمكنك إدخال الإحداثيات يدويًا.'));
    return () => { alive = false; clearTimeout(timer); if (map.current) { map.current.off(); map.current.remove(); map.current = null; } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // follow external changes (district selection / manual input / geolocation)
  useEffect(() => {
    const m = map.current; const mk = marker.current;
    if (!m || !mk) return;
    if (value?.lat && value?.lng) {
      mk.setLatLng([value.lat, value.lng]);
      if (!m.hasLayer(mk)) mk.addTo(m);
      if (!m.getBounds().contains([value.lat, value.lng])) m.setView([value.lat, value.lng], 14, { animate: false });
    } else {
      m.setView([center.lat, center.lng], 12, { animate: false });
    }
  }, [value?.lat, value?.lng, center.lat, center.lng]);

  const locate = () => {
    if (!navigator.geolocation) { setErr('تحديد الموقع غير مدعوم في هذا المتصفح.'); return; }
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setGeoBusy(false); onChange({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) }); },
      () => { setGeoBusy(false); setErr('لم يُسمح بتحديد الموقع. اختر الموقع بالنقر على الخريطة.'); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div>
      <div className="relative rounded-2xl overflow-hidden border border-line bg-sand-soft" style={{ height: 260 }}>
        <div ref={box} className="absolute inset-0" style={{ direction: 'ltr' }} aria-label="خريطة اختيار موقع المزرعة" />
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
        <button type="button" className="btn btn-ghost btn-sm" onClick={locate} disabled={geoBusy}><LocateFixed size={15} />{geoBusy ? 'جارٍ التحديد…' : 'استخدام موقعي الحالي'}</button>
        <span className="text-muted flex items-center gap-1"><MapPin size={13} />انقر على الخريطة لتحديد موقع المزرعة.</span>
      </div>
      {err && <p className="text-xs text-[#8a6533] mt-1">{err}</p>}
    </div>
  );
}
