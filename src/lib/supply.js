// Pure helpers for the shared supply flow (listing → request → agreement → delivery → completion).

export const REQUEST_STATUS = {
  pending: { ar: 'بانتظار موافقة المزارع', tone: 'gold' },
  revision: { ar: 'طلب المزارع عرضًا معدّلًا', tone: 'gold' },
  accepted: { ar: 'تم الاتفاق', tone: 'olive' },
  delivered: { ar: 'تم التوريد — بانتظار تأكيد الاستلام', tone: 'gold' },
  completed: { ar: 'مكتمل', tone: 'olive' },
  rejected: { ar: 'مرفوض', tone: 'red' },
  cancelled: { ar: 'ملغى من الجهة', tone: 'muted' },
};

export const LISTING_STATUS = {
  new: { ar: 'جديد', tone: 'olive' },
  available: { ar: 'متاح للتوريد', tone: 'olive' },
  requested: { ar: 'يوجد طلب من جهة', tone: 'gold' },
  awaiting: { ar: 'بانتظار موافقة المزارع', tone: 'gold' },
  agreed: { ar: 'تم الاتفاق', tone: 'olive' },
  supplied: { ar: 'تم التوريد', tone: 'gold' },
  completed: { ar: 'مكتمل', tone: 'muted' },
};
export const LISTING_STATUS_ORDER = ['new', 'available', 'requested', 'awaiting', 'agreed', 'supplied', 'completed'];

export const TRANSPORT = {
  company: 'الجهة تتولى الجمع والنقل',
  farmer: 'المزارع يوصل إلى موقع الجهة',
  shared: 'يُتفق على النقل لاحقًا',
};

export const ACTIVE = ['pending', 'revision', 'accepted', 'delivered'];

export function requestsFor(listingId, requests) {
  return requests.filter((r) => r.listingId === listingId);
}

// kg already committed to agreements (accepted / delivered use the agreed kg,
// completed uses the weighed kg actually received).
export function committedKg(listing, requests) {
  return requestsFor(listing.id, requests).reduce((s, r) => {
    if (r.status === 'accepted' || r.status === 'delivered') return s + r.kg;
    if (r.status === 'completed') return s + (r.receivedKg ?? r.kg);
    return s;
  }, 0);
}

export function remainingKg(listing, requests) {
  return Math.max(0, Math.round((listing.quantity - committedKg(listing, requests)) * 10) / 10);
}

export function listingStatus(listing, requests, now = Date.now()) {
  const rs = requestsFor(listing.id, requests);
  const rem = remainingKg(listing, requests);
  if (rs.some((r) => r.status === 'pending')) return 'awaiting';
  if (rs.some((r) => r.status === 'revision')) return 'requested';
  if (rs.some((r) => r.status === 'delivered')) return 'supplied';
  if (rs.some((r) => r.status === 'accepted')) return 'agreed';
  if (rem <= 0 && rs.some((r) => r.status === 'completed')) return 'completed';
  if (rs.length === 0 && now - new Date(listing.createdAt).getTime() < 48 * 3600 * 1000) return 'new';
  return 'available';
}

export function walletTotals(wallet) {
  const earned = wallet.transactions.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
  const redeemed = wallet.transactions.filter((t) => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
  return { earned, redeemed, balance: earned - redeemed };
}

export const nf = (v) => (Number(v) || 0).toLocaleString('ar-SA-u-nu-latn');
