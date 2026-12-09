import { FileSignature } from 'lucide-react';
import { RequestBadge } from './status';
import { DemoBadge } from './ui';
import { WASTE_MATERIALS, QUALITIES, fmtKg } from '../data/catalog';
import { TRANSPORT, REQUEST_STATUS } from '../lib/supply';
import { fmtDate } from '../lib/files';

const sar = (v) => `${(Number(v) || 0).toLocaleString('ar-SA-u-nu-latn')} ريال`;

// Shared view of one supply request, used by both portals. `party` decides
// whose name is shown as the counterpart.
export default function RequestCard({ r, party, children, highlight }) {
  const l = r.listing || {};
  const m = WASTE_MATERIALS[l.material];
  return (
    <article id={r.id} data-request={r.id} data-status={r.status} className={`card p-4 ${highlight ? 'ring-2 ring-gold/50' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-bold text-olive-deep">{party === 'farmer' ? r.company : l.farm}</div>
          <div className="text-xs text-muted"><code className="ltr">{r.id}</code> · {fmtDate(r.createdAt)} {r.demo && <DemoBadge className="ms-1">تجريبي</DemoBadge>}</div>
        </div>
        <RequestBadge status={r.status} />
      </div>
      <div className="flex gap-3 mt-3">
        {l.image && <img src={l.image} alt="" className="w-16 h-16 rounded-xl object-cover bg-sand-soft shrink-0" />}
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm flex-1 min-w-0">
          <dt className="text-muted">الإدراج</dt><dd><code className="ltr text-xs">{r.listingId}</code> — {m?.ar} ({QUALITIES[l.quality]?.ar}) · {l.place}</dd>
          <dt className="text-muted">الكمية المطلوبة</dt><dd className="font-bold num">{fmtKg(r.kg)}</dd>
          <dt className="text-muted">العرض الإرشادي</dt><dd className="num">{sar(r.price)} <span className="text-xs text-muted">(≈ {(r.kg ? r.price / r.kg : 0).toFixed(2)} ريال/كجم)</span></dd>
          <dt className="text-muted">النقل</dt><dd>{TRANSPORT[r.transport] || '—'}</dd>
          {r.pickup?.date && <><dt className="text-muted">موعد الاستلام</dt><dd className="num">{r.pickup.date} · {{ morning: 'صباحًا', afternoon: 'عصرًا', evening: 'مساءً' }[r.pickup.slot] || ''}</dd></>}
          {r.note && <><dt className="text-muted">ملاحظة الجهة</dt><dd>{r.note}</dd></>}
          {r.farmerNote && <><dt className="text-muted">رد المزارع</dt><dd>{r.farmerNote}</dd></>}
          {r.receivedKg != null && <><dt className="text-muted">الوزن المستلم</dt><dd className="font-bold num">{fmtKg(r.receivedKg)}</dd></>}
        </dl>
      </div>
      {r.agreement && (
        <div className="mt-3 text-xs rounded-xl bg-olive/6 border border-olive/15 p-2 flex items-center gap-2">
          <FileSignature size={14} className="text-olive" />اتفاقية توريد <code className="ltr font-bold">{r.agreement.ref}</code> · {fmtDate(r.agreement.at)}
          {r.completedAt && <> · اكتملت {fmtDate(r.completedAt)}</>}
        </div>
      )}
      {r.history?.length > 1 && (
        <details className="mt-2 text-xs text-muted">
          <summary className="cursor-pointer">سجل الطلب</summary>
          <ol className="mt-1 space-y-0.5">{r.history.map((h, i) => <li key={i}>{fmtDate(h.at)} — {REQUEST_STATUS[h.status]?.ar}{h.note ? ` (${h.note})` : ''}</li>)}</ol>
        </details>
      )}
      {children && <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-line">{children}</div>}
    </article>
  );
}
