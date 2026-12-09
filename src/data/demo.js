// All entities below are FICTIONAL DEMO DATA (بيانات تجريبية). No real farms,
// companies, partnerships or agreements are represented.

export const DEMO_FARMER = {
  id: 'farmer-khalid',
  name: 'المزارع خالد',
  nameEn: 'Farmer Khalid',
  farm: 'مزرعة خالد التجريبية',
  location: 'oyoun',
  locationLabel: 'العيون، المدينة المنورة',
  phoneMasked: '05• ••• ••12',
  joined: '2026-09-14',
};

export const REWARDS = [
  { id: 'transport', ar: 'خصم نقل المخلفات', desc: 'خصم على رحلة نقل واحدة من المزرعة إلى مركز الاستلام.', cost: 150, icon: 'Truck' },
  { id: 'agri', ar: 'خدمات زراعية', desc: 'جلسة تقليم أو تسميد من مقدّم خدمة تجريبي.', cost: 250, icon: 'Sprout' },
  { id: 'partner', ar: 'قسيمة شريك', desc: 'قسيمة لدى متجر مستلزمات زراعية (جهة تجريبية).', cost: 300, icon: 'Ticket' },
];

export const DEMO_COMPANIES = [
  { id: 'c1', name: 'ورشة النخلة للتصنيع (تجريبية)', type: 'مصنّع' },
  { id: 'c2', name: 'وجهة الواحة السياحية (تجريبية)', type: 'جهة سياحية' },
  { id: 'c3', name: 'استوديو الظل للتصميم (تجريبي)', type: 'استوديو تصميم' },
  { id: 'c4', name: 'مركز فرز المخلفات (تجريبي)', type: 'معالجة مخلفات' },
];

export const DEMO_SUPPLIERS = [
  { id: 's1', name: 'مزرعة تجريبية — العوالي', location: 'awali' },
  { id: 's2', name: 'مزرعة تجريبية — قباء', location: 'quba' },
  { id: 's3', name: 'مزرعة تجريبية — العيون (2)', location: 'oyoun' },
  { id: 's4', name: 'مزرعة تجريبية — العوالي (2)', location: 'awali' },
];

const d = (s) => new Date(s).toISOString();

export function initialState() {
  return {
    version: 4,
    farmer: DEMO_FARMER,
    wallet: {
      balance: 450,
      transactions: [
        { id: 'tx-open', type: 'credit', amount: 450, ar: 'رصيد افتتاحي تجريبي (يشمل توريدات سابقة)', date: d('2026-11-02T09:00:00'), demo: true },
      ],
      vouchers: [],
    },
    // farmer's own waste records
    records: [
      {
        id: 'w-1001', owner: 'farmer-khalid', material: 'midribs', quality: 'good', quantity: 400, location: 'oyoun',
        image: '/img/samples/sample-midribs.jpg', status: 'verified', verifiedKg: 380, createdAt: d('2026-10-20T08:00:00'),
        verifiedAt: d('2026-10-26T11:00:00'), buyer: 'c1', pointsCredited: true, ai: { source: 'sample' }, demo: true,
      },
      {
        id: 'w-1002', owner: 'farmer-khalid', material: 'fronds', quality: 'excellent', quantity: 250, location: 'oyoun',
        image: '/img/samples/sample-fronds.jpg', status: 'available', createdAt: d('2026-11-28T07:30:00'), ai: { source: 'sample' }, demo: true,
      },
    ],
    // other (fictional) suppliers' packages visible in the company portal
    market: [
      { id: 'w-2001', owner: 's1', material: 'fronds', quality: 'good', quantity: 620, location: 'awali', image: '/img/samples/sample-fronds.jpg', status: 'available', createdAt: d('2026-11-20T10:00:00'), demo: true },
      { id: 'w-2002', owner: 's2', material: 'fibre', quality: 'excellent', quantity: 140, location: 'quba', image: '/img/samples/sample-fibre.jpg', status: 'available', createdAt: d('2026-11-22T10:00:00'), demo: true },
      { id: 'w-2003', owner: 's3', material: 'midribs', quality: 'excellent', quantity: 310, location: 'oyoun', image: '/img/samples/sample-midribs.jpg', status: 'available', createdAt: d('2026-11-25T10:00:00'), demo: true },
      { id: 'w-2004', owner: 's4', material: 'pruning', quality: 'medium', quantity: 900, location: 'awali', image: '/img/samples/sample-pruning.jpg', status: 'available', createdAt: d('2026-11-26T10:00:00'), demo: true },
      { id: 'w-2005', owner: 's2', material: 'fronds', quality: 'excellent', quantity: 180, location: 'quba', image: '/img/samples/sample-fronds.jpg', status: 'reserved', buyer: 'c2', createdAt: d('2026-11-18T10:00:00'), demo: true },
    ],
    requests: [
      { id: 'rq-1', company: 'c2', product: 'P02', message: 'نرغب بدراسة بستان من 3 مظلات «النخلة» فوق منطقة المطعم الخارجي.', status: 'pending', createdAt: d('2026-11-30T12:00:00'), demo: true },
    ],
    installations: [],
    settings: { headingEditorial: true, storyShowFarm: false },
  };
}

// Built-in demo stories: work from any device (no localStorage needed).
export const DEMO_STORIES = {
  'demo-p01-oyoun': {
    id: 'demo-p01-oyoun', product: 'P01', site: 'ساحة عرض تجريبية — العيون', region: 'العيون، المدينة المنورة',
    material: 'midribs', kg: 380, verified: true, demo: true, date: '2026-11-05', ref: 'MDR-ST-2026-0001',
    farm: 'مزرعة خالد التجريبية',
  },
  'demo-p02-quba': {
    id: 'demo-p02-quba', product: 'P02', site: 'مطعم خارجي تجريبي — قباء', region: 'قباء، المدينة المنورة',
    material: 'midribs', kg: 520, verified: true, demo: true, date: '2026-11-12', ref: 'MDR-ST-2026-0002',
    farm: 'مزرعة تجريبية — قباء',
  },
};
