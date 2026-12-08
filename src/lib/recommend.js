import { PRODUCTS, WASTE_MATERIALS, QUALITIES, PALM_PARTS, RECOMMENDED_CODES, META } from '../data/catalog';

/*
 TRANSPARENT DEMO RULES (shown to the user in the UI as well)
 ------------------------------------------------------------
 requiredKg   = raw residue of the registered material needed for ONE unit
                = finished palm mass in the 3D model's BOM ÷ processing yield
 coverage     = min(1, availableKg ÷ requiredKg)
 relevance    = 1.0 if the material is one of the product's two largest palm
                materials, 0.5 if it is used at all, 0 if not used
 qualityScore = 1.0 excellent, 0.85 good, 0.6 medium
 score (0–100)= 40 × coverage + 30 × relevance + 30 × qualityScore
 The score is a planning aid computed from those three numbers. It is NOT a
 measured or scientific compatibility percentage.
*/
export const RULES_TEXT = [
  'الكمية المطلوبة = كتلة المادة النخيلية في جدول كميات النموذج ÷ نسبة المردود بعد المعالجة',
  'التغطية = الكمية المتاحة ÷ الكمية المطلوبة (بحد أقصى 1)',
  'الصلة = 1 إذا كانت المادة من أكبر مادتين نخيليتين في المنتج، 0.5 إذا استُخدمت، 0 إذا لم تُستخدم',
  'معامل الجودة = 1 ممتازة، 0.85 جيدة، 0.6 متوسطة',
  'درجة التوافق = 40 × التغطية + 30 × الصلة + 30 × معامل الجودة',
];

export function evaluateProduct(product, { material, quantity, quality }) {
  const m = WASTE_MATERIALS[material];
  const q = QUALITIES[quality] || QUALITIES.good;
  const key = m?.key;
  const raw = product.raw || {};
  const parts = Object.entries(raw).sort((a, b) => b[1] - a[1]);
  const requiredKg = key ? raw[key] || 0 : 0;
  const used = requiredKg > 0;
  const top2 = parts.slice(0, 2).map(([k]) => k);
  const relevance = !used ? 0 : top2.includes(key) ? 1 : 0.5;
  const available = Number(quantity) || 0;
  const coverage = used ? Math.min(1, available / requiredKg) : 0;
  const score = Math.round(40 * coverage + 30 * relevance + 30 * q.factor);
  const units = used ? Math.floor(available / requiredKg) : 0;
  let status;
  if (!used) status = { id: 'na', ar: 'لا يستخدم هذه المادة', tone: 'muted' };
  else if (q.id === 'medium') status = { id: 'process', ar: 'ممكن بعد معالجة إضافية للرطوبة والشوائب', tone: 'gold' };
  else if (coverage >= 1) status = { id: 'ready', ar: 'ممكن فنيًا — الكمية كافية لوحدة واحدة على الأقل', tone: 'olive' };
  else status = { id: 'partial', ar: `ممكن جزئيًا — يغطي ${Math.round(coverage * 100)}٪ من حاجة وحدة واحدة`, tone: 'gold' };
  const otherNeeds = parts
    .filter(([k]) => k !== key)
    .map(([k, kg]) => ({ key: k, ar: PALM_PARTS[k]?.ar || k, kg, fromFarm: PALM_PARTS[k]?.fromFarm }));
  return { product, requiredKg, coverage, relevance, qualityFactor: q.factor, score, units, status, otherNeeds, used };
}

export function recommend(input, codes = RECOMMENDED_CODES) {
  return PRODUCTS.filter((p) => codes.includes(p.code))
    .map((p) => evaluateProduct(p, input))
    .sort((a, b) => b.score - a.score);
}

export function estimatePoints(material, quantity, quality) {
  const m = WASTE_MATERIALS[material];
  const q = QUALITIES[quality];
  if (!m || !q) return 0;
  return Math.round((Number(quantity) || 0) * m.ratePerKg * q.factor);
}

export const POINTS_RULE = 'النقاط التقديرية = الكمية (كجم) × معدل المادة × معامل الجودة. تُضاف النقاط فعليًا فقط بعد تأكيد الاستلام والوزن.';

export function impactOf(kg) {
  const perPalm = META?.residue_per_palm_kg || 20;
  return {
    divertedKg: kg,
    palmsEquivalent: kg / perPalm,
    note: `تقدير إرشادي: يعادل مخلفات التقليم السنوية لنحو ${(kg / perPalm).toFixed(0)} نخلة (افتراض ${perPalm} كجم للنخلة سنويًا، يحتاج تحققًا محليًا).`,
  };
}
