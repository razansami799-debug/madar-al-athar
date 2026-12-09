import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Camera, Trash2, Recycle, Handshake } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { PageHeader, Pill, Empty, DemoBadge, Modal } from '../../components/ui';
import { ListingBadge } from '../../components/status';
import { WASTE_MATERIALS, QUALITIES, fmtKg } from '../../data/catalog';
import { LISTING_STATUS, LISTING_STATUS_ORDER, ACTIVE } from '../../lib/supply';
import { fmtDate } from '../../lib/files';

export default function MyWaste() {
  const { derived, actions, toast } = useApp();
  const { hash } = useLocation();
  const [f, setF] = useState('all');
  const [del, setDel] = useState(null);
  const L = derived.myListings;
  const list = L.filter((l) => f === 'all' || l.status === f);
  const counts = Object.fromEntries(LISTING_STATUS_ORDER.map((s) => [s, L.filter((l) => l.status === s).length]));

  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'center' }); }, [hash]);

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة المزارعين" title="مخلفاتي" subtitle="كل الإدراجات التي سجّلتها وحالة كل منها. الكمية المتاحة = المسجّلة ناقص ما تم الاتفاق عليه أو توريده."
        actions={<Link to="/farmer/register" className="btn btn-primary"><Camera size={18} />تسجيل مخلفات جديدة</Link>} />
      <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="تصفية حسب الحالة">
        <Pill active={f === 'all'} onClick={() => setF('all')}>الكل (<span className="num">{L.length}</span>)</Pill>
        {LISTING_STATUS_ORDER.filter((s) => counts[s]).map((s) => <Pill key={s} active={f === s} onClick={() => setF(s)}>{LISTING_STATUS[s].ar} (<span className="num">{counts[s]}</span>)</Pill>)}
      </div>
      {list.length === 0 ? <Empty icon={Recycle} title="لا توجد إدراجات" action={<Link to="/farmer/register" className="btn btn-primary btn-sm">تسجيل مخلفات</Link>} /> : (
        <div className="grid md:grid-cols-2 gap-3" data-testid="my-listings">
          {list.map((l) => {
            const reqs = derived.farmerRequests.filter((r) => r.listingId === l.id);
            const activeReqs = reqs.filter((r) => ACTIVE.includes(r.status)).length;
            const pct = l.quantity ? Math.round(((l.quantity - l.remaining) / l.quantity) * 100) : 0;
            return (
              <article key={l.id} id={l.id} className={`card p-3 flex gap-3 ${hash === `#${l.id}` ? 'ring-2 ring-gold/50' : ''}`} data-listing={l.id}>
                <img src={l.image} alt={`صورة ${WASTE_MATERIALS[l.material]?.ar}`} className="w-24 h-24 rounded-xl object-cover bg-sand-soft shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0"><div className="font-bold truncate">{WASTE_MATERIALS[l.material]?.ar}</div><code className="ltr text-xs text-muted">{l.id}</code></div>
                    <ListingBadge status={l.status} />
                  </div>
                  <div className="text-xs text-muted mt-1">{QUALITIES[l.quality]?.ar} · {l.place} · {fmtDate(l.createdAt)} {l.demo && <DemoBadge className="ms-1">تجريبي</DemoBadge>}</div>
                  <div className="mt-2 text-sm flex flex-wrap gap-x-4"><span>المسجّل <b className="num">{fmtKg(l.quantity)}</b></span><span>المتاح <b className="num" data-testid="remaining">{fmtKg(l.remaining)}</b></span></div>
                  <div className="h-1.5 rounded bg-line mt-1.5"><div className="h-full rounded bg-olive" style={{ width: `${pct}%` }} /></div>
                  <div className="flex items-center gap-2 mt-2">
                    {reqs.length > 0 && <Link to="/farmer/requests" className="btn btn-ghost btn-sm"><Handshake size={14} />{reqs.length} طلب{activeReqs ? ` (${activeReqs} نشط)` : ''}</Link>}
                    {reqs.length === 0 && <button className="btn btn-ghost btn-sm text-red-800" onClick={() => setDel(l)} aria-label={`حذف ${l.id}`}><Trash2 size={14} />حذف</button>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <Modal open={Boolean(del)} onClose={() => setDel(null)} title="حذف الإدراج">
        {del && <>
          <p className="text-sm">سيُحذف الإدراج <code className="ltr">{del.id}</code> ولن يظهر للجهات.</p>
          <div className="grid grid-cols-2 gap-2 mt-4"><button className="btn btn-ghost" onClick={() => setDel(null)}>إلغاء</button>
            <button className="btn btn-primary" onClick={() => { const r = actions.deleteListing(del.id); toast(r.ok ? 'تم حذف الإدراج' : 'لا يمكن حذف إدراج عليه طلبات', r.ok ? 'info' : 'error'); setDel(null); }}>حذف</button></div>
        </>}
      </Modal>
    </div>
  );
}
