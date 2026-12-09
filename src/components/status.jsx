import { Tone } from './ui';
import { LISTING_STATUS, REQUEST_STATUS } from '../lib/supply';

export function ListingBadge({ status }) {
  const s = LISTING_STATUS[status] || LISTING_STATUS.available;
  return <Tone tone={s.tone} data-status={status}>{s.ar}</Tone>;
}
export function RequestBadge({ status }) {
  const s = REQUEST_STATUS[status] || REQUEST_STATUS.pending;
  return <Tone tone={s.tone}>{s.ar}</Tone>;
}

// Order (project) status. Manufacturer sees 4 steps; client sees 3 stages.
export const PROJECT_LABEL = { submitted: 'طلب مستلم', review: 'مراجعة التصميم والكميات', manufacturing: 'قيد التصنيع', installed: 'مُركّب في الوجهة' };
export const CLIENT_STAGES = [
  { id: 'review', ar: 'قيد المراجعة', of: ['submitted', 'review'] },
  { id: 'manufacturing', ar: 'جاري التصنيع', of: ['manufacturing'] },
  { id: 'installed', ar: 'تم التركيب', of: ['installed'] },
];
export const clientStage = (status) => Math.max(0, CLIENT_STAGES.findIndex((s) => s.of.includes(status)));
const PTONE = { submitted: 'gold', review: 'gold', manufacturing: 'olive', installed: 'olive' };
export function ProjectBadge({ status, client = false }) {
  const label = client ? CLIENT_STAGES[clientStage(status)].ar : PROJECT_LABEL[status] || status;
  return <Tone tone={PTONE[status] || 'muted'} data-status={status}>{label}</Tone>;
}
