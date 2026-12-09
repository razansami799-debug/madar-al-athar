import generated from './generated.json';

// ------------------------------------------------------------------ materials
// Farmer-facing waste categories (what a farmer can register) and how each maps
// onto the palm-material groups used by the product BOMs.
export const WASTE_MATERIALS = {
  fronds: {
    id: 'fronds', ar: 'سعف النخيل', en: 'Palm fronds (saaf / khoos)', key: 'frond', ratePerKg: 0.8,
    sample: '/img/samples/sample-fronds.jpg',
    process: 'فرز وغسل ثم معالجة بمحلول البورات وتجفيف بالظل حتى رطوبة أقل من 12٪، ثم تقطيع الخوص ونسجه.',
    uses: 'وحدات التظليل المنسوجة، تكسية الأحواض، ألواح الحواجز.',
  },
  midribs: {
    id: 'midribs', ar: 'جريد النخيل', en: 'Palm midribs (jareed)', key: 'jareed', ratePerKg: 1.0,
    sample: '/img/samples/sample-midribs.jpg',
    process: 'إزالة الخوص والشوك ثم القص والتقويم والمعالجة بالبورات والتجفيف والصنفرة.',
    uses: 'شبك الروشان، الشرائح والسواتر، القضبان الزخرفية.',
  },
  fibre: {
    id: 'fibre', ar: 'ليف النخيل', en: 'Palm fibre (lif)', key: 'lif', ratePerKg: 1.2,
    sample: '/img/samples/sample-fibre.jpg',
    process: 'نقع الليف وتمشيطه ثم فتله حبالًا أو كبسه مع اللاتكس الطبيعي كحشوة للمقاعد.',
    uses: 'الحبال والربطات الزخرفية، نسيج المقاعد، حشوات الوسائد.',
  },
  pruning: {
    id: 'pruning', ar: 'مخلفات تقليم النخيل', en: 'Palm pruning residue (mixed)', key: 'composite', ratePerKg: 0.5,
    sample: '/img/samples/sample-pruning.jpg',
    process: 'فرز وطحن الكرب والقطع المختلطة ثم استخدامها مادةً ليفية مالئة في الألواح المركبة (مع نوى التمر ورابط حيوي).',
    uses: 'الألواح المركبة للوحات الإرشادية والمقاعد النحتية والحاويات (مادة قيد التطوير).',
  },
};

// generic category for anything that is not a palm residue
WASTE_MATERIALS.other = {
  id: 'other', ar: 'مخلفات زراعية أخرى', en: 'Other agricultural residue', key: null, ratePerKg: 0.3,
  sample: '/img/samples/sample-pruning.jpg',
  process: 'تُفرز وتُقيَّم من الجهة المستلمة لتحديد إمكانية إعادة توظيفها.',
  uses: 'حسب نوع المادة وتقييم الجهة.',
};

export const PALM_PARTS = {
  frond: { ar: 'سعف / خوص', fromFarm: true },
  jareed: { ar: 'جريد', fromFarm: true },
  lif: { ar: 'ليف', fromFarm: true },
  composite: { ar: 'مركّب نوى التمر وألياف التقليم', fromFarm: true },
  trunk: { ar: 'خشب جذوع النخيل (من نخيل مُزال)', fromFarm: false },
};

export const QUALITIES = {
  excellent: { id: 'excellent', ar: 'ممتازة', hint: 'جافة ونظيفة', factor: 1.0 },
  good: { id: 'good', ar: 'جيدة', hint: 'تحتاج فرزًا بسيطًا', factor: 0.85 },
  medium: { id: 'medium', ar: 'متوسطة', hint: 'بها رطوبة أو شوائب', factor: 0.6 },
};

// Districts used in the demo (Madinah region). Coordinates are approximate
// district centres used only to centre the map picker.
export const LOCATIONS = {
  oyoun: { id: 'oyoun', ar: 'العيون', en: 'Al-Oyoun', lat: 24.5640, lng: 39.5590 },
  awali: { id: 'awali', ar: 'العوالي', en: 'Al-Awali', lat: 24.4330, lng: 39.6330 },
  quba: { id: 'quba', ar: 'قباء', en: 'Quba', lat: 24.4390, lng: 39.6170 },
  aqool: { id: 'aqool', ar: 'العاقول', en: 'Al-Aqool', lat: 24.5010, lng: 39.4880 },
  other: { id: 'other', ar: 'حي آخر', en: 'Other', lat: 24.4672, lng: 39.6111 },
};
export const MADINAH_CENTER = { lat: 24.4672, lng: 39.6111 };
export const CITIES = ['المدينة المنورة', 'ينبع', 'العلا', 'بدر', 'خيبر', 'الحناكية', 'المهد'];
export const FARM_ACTIVITIES = ['زراعة النخيل والتمور', 'زراعة مختلطة (نخيل وخضروات)', 'مشتل نخيل', 'أخرى'];
export const ENTITY_TYPES = ['مصنع', 'شركة', 'جهة حكومية', 'منشأة سياحية', 'منشأة إعادة تدوير', 'جهة تصنيع منتجات'];
export const WASTE_TYPES_ORDER = ['fronds', 'midribs', 'fibre', 'pruning', 'other'];

// ------------------------------------------------------------------ products
const AR = {
  P01: {
    category: 'shade', categoryAr: 'مظلات منحوتة',
    name: 'مظلة السعفة المنسوجة', nameEn: "SA'FA Woven Palm-Leaf Canopy",
    tagline: 'مظلة منحوتة على شكل سعفة من الجريد المنسوج يدويًا فوق كاونتر دائري للمقاهي.',
    description: 'مظلة سرجية الشكل بمسقط 5.90 × 3.90 م من طبقتين من شرائح الجريد المشقوق المنسوج يدويًا، ترتكز على ساق بوقية من GRC بلياسة جيرية بيج ممزوجة بمسحوق نوى التمر حول قلب فولاذي. تحتها كاونتر دائري مكسو بـ218 عودًا من الجريد: أعواد رأسية كثيفة تتخللها أعواد مثنية بالبخار تشكل أقواسًا وتفرعات، بسطح حلقي من الحجر الجيري المحلي ومنتصف مزروع. أعيد بناؤها من الصورة المرجعية المرفقة.',
    weeks: [6, 8],
    assemblyAr: ['صب القاعدة الخرسانية Ø2200 مع قالب براغي التثبيت (معالجة 7 أيام على الأقل).', 'تركيب بلاطات القاعدة الحجرية وإطار الأسطوانة الفولاذي وقلب الساق، وضبطها رأسيًا وحقن لوح القاعدة.', 'رفع المظلة المنسوجة بالرافعة على لوح التوزيع وربطها بالبراغي، ثم تركيب نصفي غلاف الساق والقرص.', 'إغلاق وصلة الإطار المحيطي ونسج الشرائح فوقها.', 'تركيب أعواد الجريد الرأسية والمثنية وربطها بالليف، ثم قطع الحلقة الحجرية والحوض ونقاط الري.', 'التنظيف النهائي والفحص والتسليم مع دليل الصيانة.'],
    notesAr: ['الهيكل الإنشائي فولاذي مخفي؛ الجريد والليف للنسيج والتكسية والربط.', 'الأحمال (الرياح خاصة) ومقاومة الحريق للجريد المعالج تحتاج تحقق مهندس إنشائي واختبارات قبل التنفيذ.', 'النسيج قابل للإصلاح موضعيًا دون فك المظلة؛ إعادة التزييت كل 12–18 شهرًا.'],
  },
  P02: {
    category: 'shade', categoryAr: 'مظلات منحوتة',
    name: 'مظلة شجرة الجريد – النخلة', nameEn: 'NAKHLA Jareed Tree Canopy',
    tagline: 'مظلة شجرية قمعية من جريد النخيل بطبقات متراكبة، تُزرع كبستان فوق مناطق الطعام.',
    description: 'جذع من حزمة 300 عود جريد بقطر 450 مم حول قلب فولاذي مخفي، مربوط بخمسة أشرطة من حبال الليف، ينفتح في الأعلى كمظلة قمعية بقطر 6 م وثلاث طبقات متدرجة مع 340 عودًا إضافيًا، وتغطي أسفلها خمس طبقات متراكبة من أطراف الجريد الرفيعة مربوطة على أطواق مخفية. مستوحاة من الصورة المرجعية (مطعم Lucida – Shahira Fahmy Architects) وأعيد تفسيرها بجريد النخيل؛ ليست نسخة من ذلك المشروع.',
    weeks: [4, 6],
    assemblyAr: ['صب القاعدة 1600×1600×800 مم مع 4 براغي M24 (معالجة 7 أيام).', 'تثبيت العمود الفولاذي والأذرع الثمانية والحلقتين وضبطها.', 'ترتيب أعواد الجذع في ثلاث حلقات حول القلب وتوزيع نهاياتها على الأذرع.', 'إدخال أعواد الحشو وربط كل عود بحلقتي الربط بخيط الليف وسلك ستانلس مخفي.', 'تثبيت الأطواق الخمسة أسفل الأذرع وربط طبقات أطراف الجريد بدءًا من الطبقة الخارجية.', 'لف أشرطة الليف الخمسة على الجذع وقص الحافة المموجة وفق القالب.', 'تركيب الطوق الحجري والتنظيف والتسليم.'],
    notesAr: ['تصميم مستوحى من مرجع منشور (Lucida) — أُعيد تفسيره بمواد النخيل ولا يُقدَّم كتصميم أصلي لذلك المشروع.', 'الأعواد قابلة للاستبدال فرديًا؛ الحمل الإنشائي على القلب الفولاذي المخفي.', 'يلزم تحقق مهندس من أحمال الرياح واختبار الجريد المعالج ضد الحريق.'],
  },

  P03: {
    category: 'furniture', categoryAr: 'أثاث سياحي تراثي',
    name: 'طاولة الواحة السياحية التراثية', nameEn: 'Heritage Tourist Table',
    tagline: 'طاولة طعام خارجية بإطار خشبي دافئ وسطح من الجريد المشقوق وأشرطة من الخوص المنسوج.',
    description: 'طاولة سياحية خارجية 1.60 × 0.90 م بارتفاع 0.74 م لثمانية أشخاص كحد أقصى في الأفنية والنُّزل الريفية والمقاهي التراثية. إطار من الخشب الصلب الدافئ بأرجل مستدقة مائلة قليلًا، وسطح من شرائح الجريد المشقوق المصفوفة جنبًا إلى جنب والمختومة براتنج حيوي، وأشرطة من خوص السعف المنسوج يدويًا على جوانب الطاولة يتخللها خيط زيتوني مصبوغ بنقشة تراثية، ورف سفلي منسوج من الخوص، وروابط منخفضة من حزم الجريد المربوطة بحبال الليف.',
    weeks: [3, 4],
    assemblyAr: ['قص وتجفيف الخشب وتحضير وصلات النقر واللسان للأرجل والأحزمة.', 'معالجة الجريد والخوص بالبورات وتجفيفه حتى رطوبة أقل من 12٪.', 'شق الجريد وصف شرائح السطح على القاعدة ثم ختمها براتنج حيوي شفاف.', 'نسج أشرطة الخوص على إطارات رقيقة ونسج صينية الرف السفلي.', 'تجميع الإطار ولصق الوصلات ثم تثبيت السطح والأشرطة المنسوجة.', 'تركيب روابط الجريد وربطها بحبال الليف، ثم التزييت النهائي وتركيب قواعد الضبط.'],
    notesAr: ['الخشب مادة مساندة للإطار؛ الجريد والخوص والليف هي مواد النخيل في المنتج.', 'يُحدَّد نوع الخشب الخارجي والتشطيب المقاوم للأشعة فوق البنفسجية قبل التصنيع.', 'شرائح الجريد وأشرطة الخوص قابلة للاستبدال؛ إعادة التزييت كل 12 شهرًا.'],
  },
  P04: {
    category: 'furniture', categoryAr: 'أثاث سياحي تراثي',
    name: 'كرسي الاستراحة السياحي التراثي', nameEn: 'Heritage Tourist Lounge Chair',
    tagline: 'كرسي استراحة مريح بإطار خشبي ومقعد وظهر منسوجين من خوص السعف ووسائد محشوة بالليف.',
    description: 'كرسي استراحة خارجي 0.74 × 0.78 م بارتفاع 0.90 م: إطاران جانبيان من الخشب الصلب الدافئ بأرجل خلفية مائلة، ومسند ذراع خشبي بلون جوزي، ومقعد منسوج من خوص السعف بتقعّر مريح، ومسند ظهر منسوج منحنٍ ومائل 15°، وألواح جانبية منسوجة بخيط زيتوني تراثي، ورابط سفلي على شكل H من حزم الجريد المربوطة بالليف، ووسادة مقعد ووسادة قطنية للظهر محشوتان بالليف واللاتكس الطبيعي.',
    weeks: [2, 3],
    assemblyAr: ['تشكيل الإطارات الجانبية والأرجل الخلفية المائلة وتحضير الوصلات.', 'معالجة الخوص والجريد بالبورات وتجفيفهما.', 'نسج المقعد والظهر والألواح الجانبية على إطارات مخفية.', 'تجميع الإطار وتثبيت مساند الذراعين والقضيب العلوي المنحني.', 'تركيب روابط الجريد وربطها بالليف ثم التزييت.', 'تجهيز الوسائد المحشوة بالليف والتسليم.'],
    notesAr: ['يحتاج نموذجًا أوليًا لاختبار الراحة والأحمال قبل الإنتاج.', 'أقمشة الوسائد خارجية قابلة للفك والغسل.', 'النسيج قابل للإصلاح موضعيًا؛ إعادة التزييت كل 12 شهرًا.'],
  },
};

export const RECOMMENDED_CODES = ['P01', 'P02', 'P03', 'P04'];

export const PRODUCTS = Object.keys(AR).map((code) => {
  const g = generated.products[code] || {};
  const a = AR[code];
  return {
    ...g,
    ...a,
    code,
    id: g.slug || code.toLowerCase(),
    images: g.images || {},
    files: g.files || [],
    drawings: g.drawings || [],
    dims: g.dims_m || null,
    palm: g.palm_mass_kg || {},
    raw: g.raw_residue_kg || {},
    bom: g.bom || [],
    supporting: g.supporting_mass_kg || 0,
    image: (g.images || {}).hero || (g.images || {}).cutout || null,
    available3D: Boolean(g.model),
  };
});

export const productById = (id) => PRODUCTS.find((p) => p.id === id || p.code === id);

// Indicative unit price for client orders: the BOQ cost estimate (incl. overhead
// and contingency) rounded to 50 SAR. Not a quotation.
const FALLBACK_PRICE = { P01: 60000, P02: 42000, P03: 4200, P04: 1900 };
export function unitPrice(p) {
  if (!p) return 0;
  const t = p.spec?.cost?.total;
  return t ? Math.round(t / 50) * 50 : (FALLBACK_PRICE[p.code] || 0);
}
export const leadTime = (p) => (p?.weeks ? `${p.weeks[0]}–${p.weeks[1]} أسابيع` : '—');
export function fmtSAR(v) {
  return `${Math.round(v || 0).toLocaleString('ar-SA-u-nu-latn')} ر.س`;
}
export const META = generated.meta;

export function formatDims(d) {
  if (!d) return 'قيد الإعداد';
  return `${d[0].toFixed(2)} × ${d[1].toFixed(2)} × ${d[2].toFixed(2)} م`;
}
export function fmtKg(v) {
  if (v == null) return '—';
  return `${Math.round(v).toLocaleString('ar-SA-u-nu-latn')} كجم`;
}
export function fmtBytes(b) {
  if (!b) return '';
  if (b > 1e6) return `${(b / 1e6).toFixed(1)} MB`;
  return `${Math.round(b / 1e3)} KB`;
}
