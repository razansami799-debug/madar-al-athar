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
