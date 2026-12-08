import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Recycle, MapPin, Camera, Building2 } from 'lucide-react';
import { useApp } from '../state/AppState';
import { WASTE_MATERIALS, QUALITIES, LOCATIONS, fmtKg } from '../data/catalog';
import { PageHeader, Pill, Tone, Empty, Notice, DemoBadge } from '../components/ui';
import { STATUS } from './Farmer';
import { impactOf } from '../lib/recommend';

export default function WasteMarket() {
  const { derived } = useApp();
  const [mat, setMat] = useState('all');
  const [loc, setLoc] = useState('all');
  const pk = derived.allPackages;
  const list = useMemo(() => pk.filter((r) => (mat === 'all' || r.material === mat) && (loc === 'all' || r.location === loc)), [pk, mat, loc]);
  const byMat = Object.values(WASTE_MATERIALS).map((m) => ({ m, kg: pk.filter((r) => r.material === m.id && r.status === 'available').reduce((s, r) => s + r.quantity, 0) }));
  const total = pk.reduce((s, r) => s + r.quantity, 0);
  const imp = impactOf(total);
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="سجل المخلفات الزراعية" title="مخلفات النخيل المسجّلة"
        subtitle="سجل عام بالدفعات المسجّلة في المنصة حسب المادة والمنطقة. لا يعرض أسماء المزارعين أو بيانات الاتصال."
        actions={<><Link to="/farmer/register" className="btn btn-primary"><Camera size={17} />سجّل مخلفاتك</Link><Link to="/companies" className="btn btn-ghost"><Building2 size={17} />بوابة الشركات</Link></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {byMat.map(({ m, kg }) => (
          <button key={m.id} onClick={() => setMat(mat === m.id ? 'all' : m.id)} className={`card p-3 flex items-center gap-3 text-start ${mat === m.id ? 'ring-2 ring-gold border-gold' : ''}`}>
            <img src={m.sample} alt="" className="w-12 h-12 rounded-xl object-cover" />
            <span><span className="block text-sm font-bold">{m.ar}</span><span className="block text-xs text-muted num">متاح: {fmtKg(kg)}</span></span>
          </button>
        ))}
      </div>
      <Notice className="mb-4" title="الأثر التقديري">{fmtKg(total)} مسجّلة إجمالًا. {imp.note} <DemoBadge className="ms-1" /></Notice>
      <div className="flex flex-wrap gap-1.5 mb-4">
        <Pill active={loc === 'all'} onClick={() => setLoc('all')}>كل المناطق</Pill>
        {Object.values(LOCATIONS).map((l) => <Pill key={l.id} active={loc === l.id} onClick={() => setLoc(l.id)}>{l.ar}</Pill>)}
      </div>
      {list.length === 0 ? <Empty icon={Recycle} title="لا توجد دفعات" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead className="bg-sand-soft text-muted"><tr><th className="p-3 text-start">المادة</th><th className="p-3 text-start">الكمية</th><th className="p-3 text-start">الجودة</th><th className="p-3 text-start">المنطقة</th><th className="p-3 text-start">الحالة</th></tr></thead>
            <tbody>{list.map((r) => (
              <tr key={r.id} className="border-t border-line">
                <td className="p-3"><div className="flex items-center gap-2"><img src={r.image} alt="" className="w-9 h-9 rounded-lg object-cover" />{WASTE_MATERIALS[r.material].ar}</div></td>
                <td className="p-3 num">{fmtKg(r.quantity)}</td>
                <td className="p-3">{QUALITIES[r.quality].ar}</td>
                <td className="p-3"><span className="flex items-center gap-1"><MapPin size={13} />{LOCATIONS[r.location].ar}</span></td>
                <td className="p-3"><Tone tone={STATUS[r.status].tone}>{STATUS[r.status].ar}</Tone></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted mt-3">جميع الدفعات بيانات تجريبية محفوظة في هذا المتصفح، إضافةً إلى ما تسجّله أنت.</p>
    </div>
  );
}
