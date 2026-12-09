// All entities below are FICTIONAL DEMO DATA (بيانات تجريبية). No real farms,
// companies, people, identity numbers, partnerships or agreements are represented.

// Demo-only credentials. They are not real identity numbers and are never
// checked against any government system.
export const DEMO_CREDENTIALS = {
  farmer: { nationalId: '1234567890', mobile: '0501234567' },
  company: { cr: '1010000000', mobile: '0509876543' },
};

export const FARMER_ID = 'farmer-demo';
export const COMPANY_ID = 'company-demo';

export const REWARDS = [
  { id: 'transport', ar: 'خصم نقل المخلفات', desc: 'خصم على رحلة نقل واحدة من المزرعة إلى مركز الاستلام.', cost: 150, icon: 'Truck' },
  { id: 'agri', ar: 'خدمات زراعية', desc: 'جلسة تقليم أو تسميد من مقدّم خدمة تجريبي.', cost: 250, icon: 'Sprout' },
  { id: 'partner', ar: 'قسيمة شريك', desc: 'قسيمة لدى متجر مستلزمات زراعية (جهة تجريبية).', cost: 300, icon: 'Ticket' },
];

// Other fictional organizations that appear as requesters in demo records.
export const DEMO_COMPANIES = [
  { id: 'c2', name: 'وجهة الواحة السياحية (تجريبية)', type: 'منشأة سياحية' },
  { id: 'c3', name: 'استوديو الظل للتصميم (تجريبي)', type: 'جهة تصنيع منتجات' },
  { id: 'c4', name: 'مركز فرز المخلفات (تجريبي)', type: 'منشأة إعادة تدوير' },
];

// Other fictional farms whose listings appear in the marketplace.
export const DEMO_FARMS = {
  s1: { name: 'مزرعة تجريبية — العوالي', district: 'awali' },
  s2: { name: 'مزرعة تجريبية — قباء', district: 'quba' },
  s3: { name: 'مزرعة تجريبية — العيون', district: 'oyoun' },
  s4: { name: 'مزرعة تجريبية — العاقول', district: 'aqool' },
};

const d = (s) => new Date(s).toISOString();

export function initialState() {
  return {
    version: 5,
    seq: { listing: 1010, request: 1004, agreement: 1002, project: 1001 },
    farmer: { id: FARMER_ID, profile: null },
    company: { id: COMPANY_ID, profile: null },
    // every waste listing in the platform (the logged-in farmer's and other demo farms')
    listings: [
      {
        id: 'MDR-W-1001', owner: FARMER_ID, material: 'midribs', quality: 'good', quantity: 400, district: 'oyoun',
        image: '/img/samples/sample-midribs.jpg', createdAt: d('2026-10-20T08:00:00'), ai: { source: 'sample' }, demo: true,
      },
      {
        id: 'MDR-W-1002', owner: FARMER_ID, material: 'fronds', quality: 'excellent', quantity: 180, district: 'oyoun',
        image: '/img/samples/sample-fronds.jpg', createdAt: d('2026-11-28T07:30:00'), ai: { source: 'sample' }, demo: true,
      },
      { id: 'MDR-W-1003', owner: 's1', material: 'fronds', quality: 'good', quantity: 620, district: 'awali', image: '/img/samples/sample-fronds.jpg', createdAt: d('2026-11-20T10:00:00'), demo: true },
      { id: 'MDR-W-1004', owner: 's2', material: 'fibre', quality: 'excellent', quantity: 140, district: 'quba', image: '/img/samples/sample-fibre.jpg', createdAt: d('2026-11-22T10:00:00'), demo: true },
      { id: 'MDR-W-1005', owner: 's3', material: 'midribs', quality: 'excellent', quantity: 310, district: 'oyoun', image: '/img/samples/sample-midribs.jpg', createdAt: d('2026-11-25T10:00:00'), demo: true },
      { id: 'MDR-W-1006', owner: 's4', material: 'pruning', quality: 'medium', quantity: 900, district: 'aqool', image: '/img/samples/sample-pruning.jpg', createdAt: d('2026-11-26T10:00:00'), demo: true },
    ],
    // supply requests between companies and farms. Agreement data lives on the request.
    requests: [
      {
        id: 'MDR-R-1001', listingId: 'MDR-W-1001', companyId: 'c3', kg: 400, price: 120, transport: 'company', note: 'لتصنيع شرائح الجريد.',
        status: 'completed', receivedKg: 380, points: 323, createdAt: d('2026-10-21T09:00:00'),
        agreement: { ref: 'MDR-A-1001', at: d('2026-10-22T10:00:00') }, deliveredAt: d('2026-10-25T09:00:00'), completedAt: d('2026-10-26T11:00:00'),
        history: [], demo: true,
      },
      {
        id: 'MDR-R-1002', listingId: 'MDR-W-1002', companyId: 'c2', kg: 120, price: 80, transport: 'farmer', note: 'نحتاجها لتكسية مظلات الجلسات الخارجية.',
        status: 'pending', createdAt: d('2026-12-01T12:00:00'), history: [], demo: true,
      },
      {
        id: 'MDR-R-1003', listingId: 'MDR-W-1005', companyId: COMPANY_ID, kg: 150, price: 140, transport: 'company', note: '',
        status: 'accepted', createdAt: d('2026-12-02T10:00:00'), agreement: { ref: 'MDR-A-1002', at: d('2026-12-03T08:00:00') }, history: [], demo: true,
      },
    ],
    wallet: {
      transactions: [
        { id: 'tx-1001', type: 'credit', amount: 323, ar: 'مكافأة توريد مكتمل — جريد النخيل 380 كجم', date: d('2026-10-26T11:00:00'), ref: 'MDR-R-1001', demo: true },
      ],
      vouchers: [],
    },
    projects: [],
    installations: [],
  };
}

// Built-in demo stories: work from any device (no localStorage needed).
export const DEMO_STORIES = {
  'demo-p01-oyoun': {
    id: 'demo-p01-oyoun', product: 'P01', site: 'ساحة عرض تجريبية — العيون', region: 'العيون، المدينة المنورة',
    material: 'midribs', kg: 380, verified: true, demo: true, date: '2026-11-05', ref: 'MDR-ST-2026-0001',
  },
  'demo-p02-quba': {
    id: 'demo-p02-quba', product: 'P02', site: 'مطعم خارجي تجريبي — قباء', region: 'قباء، المدينة المنورة',
    material: 'midribs', kg: 520, verified: true, demo: true, date: '2026-11-12', ref: 'MDR-ST-2026-0002',
  },
};
