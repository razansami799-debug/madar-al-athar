import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Camera, Trash2, Truck, Sparkles, Download, CheckCircle2 } from 'lucide-react';
import { useApp } from '../state/AppState';
import { WASTE_MATERIALS, QUALITIES, LOCATIONS, fmtKg } from '../data/catalog';
import { PageHeader, Tone, Empty, DemoBadge, Section, Notice } from '../components/ui';
import { STATUS } from './Farmer';
import { fmtDate, downloadCSV } from '../lib/files';
import { estimatePoints } from '../lib/recommend';

export default function MyWaste() {
  const { state, actions, derived, toast } = useApp();
  const loc = useLocation();
  useEffect(() => { if (loc.hash === '#supply') document.getElementById('supply')?.scrollIntoView({ behavior: 'smooth' }); }, [loc.hash]);
  const supply = state.records.filter((r) => r.status !== 'available');
  const exportCSV = () => downloadCSV(state.records, [
    { label: 'id', key: 'id' }, { label: 'material', get: (r) => WASTE_MATERIALS[r.material]?.en },
    { label: 'quality', key: 'quality' }, { label: 'quantity_kg', key: 'quantity' }, { label: 'location', get: (r) => LOCATIONS[r.location]?.en },
    { label: 'status', key: 'status' }, { label: 'verified_kg', key: 'verifiedKg' }, { label: 'created', key: 'createdAt' },
  ], 'madar-my-waste.csv');
  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة المزارع" title="مخلفاتي" subtitle="كل دفعة تمر بمراحل: متاحة ← محجوزة من جهة ← سُلّمت ← توريد موثّق بالوزن (تُضاف النقاط هنا)."
        actions={<><button className="btn btn-ghost" onClick={exportCSV}><Download size={17} />CSV</button><Link to="/farmer/register" className="btn btn-primary"><Camera size={17} />تسجيل جديد</Link></>} />
      {state.records.length === 0 ? <Empty title="لا توجد سجلات" action={<Link to="/farmer/register" className="btn btn-primary">تسجيل مخلفات</Link>} /> : (
        <div className="grid md:grid-cols-2 gap-3 mb-10">
          {state.records.map((r) => (
            <div key={r.id} className="card p-4 flex gap-4">
              <img src={r.image} alt="" className="w-24 h-24 rounded-2xl object-cover bg-sand-soft shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div><div className="font-bold">{WASTE_MATERIALS[r.material]?.ar}</div><div className="text-sm num">{fmtKg(r.quantity)} · {QUALITIES[r.quality]?.ar}</div></div>
                  <Tone tone={STATUS[r.status]?.tone}>{STATUS[r.status]?.ar}</Tone>
                </div>
                <div className="text-xs text-muted mt-1">{LOCATIONS[r.location]?.ar} · {fmtDate(r.createdAt)} {r.demo && <DemoBadge className="ms-1" />}</div>
                {r.buyer && <div className="text-xs mt-1">الجهة: <b>{derived.companyName(r.buyer)}</b></div>}
                {r.status === 'verified' && <div className="text-xs mt-1 text-olive font-bold">الوزن المعتمد: {fmtKg(r.verifiedKg)}{r.points ? ` · +${r.points} نقطة` : ''}</div>}
                <div className="flex flex-wrap gap-2 mt-3">
                  <Link to={`/farmer/recommendations/${r.id}`} className="btn btn-ghost btn-sm"><Sparkles size={14} />التوصيات</Link>
                  {r.status === 'available' && <button className="btn btn-ghost btn-sm text-red-700" onClick={() => { actions.deleteRecord(r.id); toast('تم حذف السجل', 'info'); }}><Trash2 size={14} />حذف</button>}
                  {r.status === 'reserved' && <button className="btn btn-primary btn-sm" onClick={() => { actions.markDelivered(r.id); toast('تم تسجيل التسليم. بانتظار تأكيد الوزن من الجهة المستلمة.'); }}><Truck size={14} />تم التسليم</button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Section title="سجل التوريد" className="scroll-mt-24">
        <div id="supply" />
        <Notice className="mb-3">الحجز وتأكيد الوزن تقوم بهما الجهة المستلمة في <Link className="font-bold underline" to="/companies">بوابة الشركات</Link>. في هذا العرض يمكنك تجربة الدورين من المتصفح نفسه.</Notice>
        {supply.length === 0 ? <Empty icon={Truck} title="لا توجد توريدات بعد" text="عندما تحجز جهة إحدى دفعاتك ستظهر هنا." /> : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-sand-soft text-muted"><tr><th className="text-start p-3">الدفعة</th><th className="text-start p-3">الجهة</th><th className="text-start p-3">الحالة</th><th className="text-start p-3">الوزن المعتمد</th><th className="text-start p-3">النقاط</th></tr></thead>
              <tbody>
                {supply.map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="p-3">{WASTE_MATERIALS[r.material]?.ar} <span className="num">{fmtKg(r.quantity)}</span></td>
                    <td className="p-3">{derived.companyName(r.buyer)}</td>
                    <td className="p-3"><Tone tone={STATUS[r.status]?.tone}>{STATUS[r.status]?.ar}</Tone></td>
                    <td className="p-3 num">{r.verifiedKg ? fmtKg(r.verifiedKg) : '—'}</td>
                    <td className="p-3 num">{r.status === 'verified' ? (r.points ? `+${r.points}` : <span className="flex items-center gap-1 text-olive"><CheckCircle2 size={14} />ضمن الرصيد الافتتاحي</span>) : `≈ ${estimatePoints(r.material, r.quantity, r.quality)}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}
