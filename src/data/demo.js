// All entities below are FICTIONAL DEMO DATA (بيانات تجريبية). No real farms,
// companies, people, identity numbers, partnerships or agreements are represented.

// Demo-only credentials. They are not real identity numbers and are never
// checked against any government system.
export const DEMO_CREDENTIALS = {
  farmer: { nationalId: '1234567890', mobile: '0501234567' },
  company: { cr: '1010000000', mobile: '0509876543' },
  client: { cr: '4650000000', mobile: '0551234567' },
};

export const FARMER_ID = 'farmer-demo';
export const COMPANY_ID = 'company-demo';
export const CLIENT_ID = 'client-demo';
// Shown as the manufacturer until the company portal saves its own profile.
export const DEFAULT_MANUFACTURER = 'ورشة مدار للتصنيع (تجريبية)';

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

// Fictional tourism venues (clients) that appear in the manufacturer's orders and inbox.
export const DEMO_CLIENTS = [
  { id: 'v1', name: 'منتجع الواحة التراثي (تجريبي)', type: 'منتجع ونُزل ريفي', district: 'awali' },
  { id: 'v2', name: 'مقهى الحرّة الشرقية (تجريبي)', type: 'مقهى تراثي', district: 'oyoun' },
];

// Other fictional farms whose listings appear in the marketplace.
export const DEMO_FARMS = {
  s1: { name: 'مزرعة تجريبية — العوالي', district: 'awali' },
  s2: { name: 'مزرعة تجريبية — قباء', district: 'quba' },
  s3: { name: 'مزرعة تجريبية — العيون', district: 'oyoun' },
  s4: { name: 'مزرعة تجريبية — العاقول', district: 'aqool' },
};

const d = (s) => new Date(s).toISOString();

// Seed records added in state v6 (client orders, conversations, QR counters).
export function v6Seed() {
  return {
    projects: [
      {
        id: 'MDR-P-0901', product: 'P02', units: 3, clientId: 'v1', site: 'ساحة الطعام الخارجية', district: 'awali', city: 'المدينة المنورة',
        unitPrice: 0, notes: 'نرغب بثلاث مظلات بأحجام متدرجة حول ساحة الطعام.', status: 'review', companyId: COMPANY_ID,
        createdAt: d('2026-11-24T09:00:00'), history: [{ at: d('2026-11-24T09:00:00'), status: 'submitted' }, { at: d('2026-11-25T10:00:00'), status: 'review' }], demo: true,
      },
      {
        id: 'MDR-P-0902', product: 'P04', units: 12, clientId: 'v2', site: 'الجلسة الخارجية للمقهى', district: 'oyoun', city: 'المدينة المنورة',
        unitPrice: 0, notes: 'وسائد بلون رملي وشعار المقهى محفور على مسند الظهر.', status: 'manufacturing', companyId: COMPANY_ID,
        createdAt: d('2026-11-10T09:00:00'), history: [{ at: d('2026-11-10T09:00:00'), status: 'submitted' }, { at: d('2026-11-11T09:00:00'), status: 'review' }, { at: d('2026-11-14T09:00:00'), status: 'manufacturing' }], demo: true,
      },
      {
        id: 'MDR-P-0903', product: 'P03', units: 6, clientId: CLIENT_ID, site: 'فناء الضيافة', district: 'quba', city: 'المدينة المنورة',
        unitPrice: 0, notes: 'ست طاولات للفناء مع رف سفلي.', status: 'manufacturing', companyId: COMPANY_ID,
        createdAt: d('2026-11-18T09:00:00'), history: [{ at: d('2026-11-18T09:00:00'), status: 'submitted' }, { at: d('2026-11-19T09:00:00'), status: 'review' }, { at: d('2026-11-22T09:00:00'), status: 'manufacturing' }], demo: true,
      },
      {
        id: 'MDR-P-0904', product: 'P01', units: 1, clientId: CLIENT_ID, site: 'ركن القهوة عند المدخل', district: 'quba', city: 'المدينة المنورة',
        unitPrice: 0, notes: '', status: 'installed', companyId: COMPANY_ID, installationId: 'ins-demo-0904',
        createdAt: d('2026-10-01T09:00:00'), history: [{ at: d('2026-10-01T09:00:00'), status: 'submitted' }, { at: d('2026-10-03T09:00:00'), status: 'review' }, { at: d('2026-10-08T09:00:00'), status: 'manufacturing' }, { at: d('2026-11-30T09:00:00'), status: 'installed' }], demo: true,
      },
    ],
    installations: [
      { id: 'ins-demo-0904', ref: 'MDR-ST-2026-0003', product: 'P01', site: 'ركن القهوة — نُزل تجريبي في قباء', region: 'قباء، المدينة المنورة', material: 'midribs', kg: 367, verified: true, date: '2026-11-30', projectId: 'MDR-P-0904', demo: true },
    ],
    threads: [
      {
        id: 'MDR-T-1001', clientId: 'v1', product: 'P03', projectId: null, subject: 'طاولات بطول 2.2 م لمجموعات العائلات',
        messages: [
          { id: 'm1', from: 'client', text: 'السلام عليكم، هل يمكن تصنيع طاولة الواحة بطول 2.20 م لثمانية أشخاص؟', at: d('2026-12-05T10:12:00') },
          { id: 'm2', from: 'client', text: 'نحتاج 4 طاولات قبل نهاية يناير إن أمكن.', at: d('2026-12-05T10:14:00') },
        ],
        read: { client: d('2026-12-05T10:14:00'), manufacturer: null }, demo: true,
      },
      {
        id: 'MDR-T-1002', clientId: 'v2', product: 'P04', projectId: 'MDR-P-0902', subject: 'شعار المقهى على مسند الظهر',
        messages: [
          { id: 'm1', from: 'client', text: 'أرفقنا الشعار بالبريد. نفضّل الحفر على الإطار الخشبي العلوي.', at: d('2026-11-15T12:00:00') },
          { id: 'm2', from: 'manufacturer', text: 'تم. سنرسل نموذج حفر على قطعة تجريبية للاعتماد.', at: d('2026-11-15T15:20:00') },
          { id: 'm3', from: 'client', text: 'ممتاز، بانتظار الصورة.', at: d('2026-12-06T09:05:00') },
        ],
        read: { client: d('2026-12-06T09:05:00'), manufacturer: d('2026-11-15T15:20:00') }, demo: true,
      },
      {
        id: 'MDR-T-1003', clientId: CLIENT_ID, product: 'P03', projectId: 'MDR-P-0903', subject: 'طلب MDR-P-0903',
        messages: [
          { id: 'm1', from: 'manufacturer', text: 'بدأنا تصنيع الطاولات الست. الجريد معالج ويجف حاليًا، والتسليم المتوقع خلال 3 أسابيع.', at: d('2026-11-22T11:00:00') },
        ],
        read: { client: null, manufacturer: d('2026-11-22T11:00:00') }, demo: true,
      },
    ],
    qr: { printed: 2, scans: 37, demo: true },
  };
}

export function initialState() {
  const seed = v6Seed();
  return {
    version: 6,
    seq: { listing: 1010, request: 1004, agreement: 1002, project: 1001, thread: 1003, farm: 1000 },
    farmer: { id: FARMER_ID, profile: null },
    company: { id: COMPANY_ID, profile: null },
    client: { id: CLIENT_ID, profile: null },
    farms: [],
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
    projects: seed.projects,
    installations: seed.installations,
    threads: seed.threads,
    qr: seed.qr,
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
