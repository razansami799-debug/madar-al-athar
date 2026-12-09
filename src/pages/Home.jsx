import { Link } from 'react-router';
import { Tractor, Building2, ScanLine, Camera, Sparkles, Boxes, Box, Factory, Landmark, ArrowLeft, FileSearch, PackageSearch } from 'lucide-react';
import { PRODUCTS, RECOMMENDED_CODES, fmtKg } from '../data/catalog';
import { useApp } from '../state/AppState';
import { DemoBadge } from '../components/ui';
import MadarLogo from '../components/MadarLogo';

const JOURNEY = [
  { icon: Camera, t: 'المخلفات الزراعية', s: 'تصوير وتسجيل' },
  { icon: Sparkles, t: 'تحليل بالذكاء الاصطناعي', s: 'تصنيف المادة والجودة' },
  { icon: PackageSearch, t: 'توصية المنتج', s: 'قواعد شفافة' },
  { icon: Box, t: 'تصميم ثلاثي الأبعاد', s: 'نماذج بمقاسات حقيقية' },
  { icon: ScanLine, t: 'الواقع المعزز', s: 'المعاينة في الموقع' },
  { icon: Factory, t: 'التصنيع', s: 'جدول كميات وملفات فنية' },
  { icon: Landmark, t: 'أثر سياحي مستدام', s: 'قصة عبر QR' },
];

export default function Home() {
  const { state, derived } = useApp();
  const hero = PRODUCTS.find((p) => p.code === 'P01');
  const available = derived.allPackages.filter((r) => r.status === 'available');
  const availableKg = available.reduce((s, r) => s + Number(r.quantity || 0), 0);
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          {hero?.images?.hero && <img src={hero.images.hero} alt="" className="w-full h-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-l from-sand via-sand/90 to-sand/20 lg:to-transparent" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 lg:px-6 py-12 lg:py-24">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-5"><span className="chip bg-white border border-line text-olive">المدينة المنورة · الاقتصاد الدائري</span><DemoBadge>نموذج أولي للعرض</DemoBadge></div>
            <div className="mb-4 hidden sm:block"><MadarLogo variant="symbol" height={70} /></div>
            <h1 className="text-4xl lg:text-6xl font-extrabold text-olive-deep leading-[1.25]">من المخلفات الزراعية<br />إلى <span className="text-gold">أثر سياحي</span> مستدام</h1>
            <p className="ltr text-muted mt-3 text-left lg:text-right font-[family-name:var(--font-latin)]" dir="ltr">From Agricultural Waste to Sustainable Tourism Impact.</p>
            <p className="mt-5 text-lg text-ink/85 max-w-xl">منصة تربط مزارعي النخيل بالمصنعين والمصممين والجهات السياحية، وتحوّل السعف والجريد والليف إلى منتجات معمارية وسياحية يمكن معاينتها بالواقع المعزز قبل تصنيعها.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/farmer/register" className="btn btn-primary"><Camera size={18} />تسجيل مخلفات جديدة</Link>
              <Link to="/products" className="btn btn-ghost"><Box size={18} />استكشف المنتجات ثلاثية الأبعاد</Link>
              <Link to="/ar/p01-safa-woven-leaf-canopy" className="btn btn-gold"><ScanLine size={18} />اعرض المظلة في موقعي</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 lg:px-6 -mt-2 lg:-mt-10 relative">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="card p-4"><div className="text-muted text-sm">مخلفات متاحة الآن</div><div className="text-2xl font-extrabold text-olive-deep num">{fmtKg(availableKg)}</div><div className="text-xs text-muted">{available.length} دفعة · بيانات تجريبية</div></div>
          <div className="card p-4"><div className="text-muted text-sm">توريد موثّق للمزارع خالد</div><div className="text-2xl font-extrabold text-olive-deep num">{fmtKg(derived.verifiedKg)}</div><div className="text-xs text-muted">{derived.deliveries} توريد</div></div>
          <div className="card p-4"><div className="text-muted text-sm">تصاميم ثلاثية الأبعاد</div><div className="text-2xl font-extrabold text-olive-deep num">{PRODUCTS.filter((p) => p.available3D).length.toLocaleString('ar-SA-u-nu-latn')}</div><div className="text-xs text-muted">GLB + USDZ للواقع المعزز</div></div>
          <div className="card p-4"><div className="text-muted text-sm">رصيد المحفظة</div><div className="text-2xl font-extrabold text-olive-deep num">{state.wallet.balance.toLocaleString('ar-SA-u-nu-latn')} نقطة</div><div className="text-xs text-muted">تتحدث مع كل توريد واستبدال</div></div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 lg:px-6 py-14">
        <h2 className="text-2xl lg:text-3xl font-extrabold text-olive-deep mb-6">مشكلتان… وحلّان</h2>
        <div className="grid lg:grid-cols-2 gap-4">
          {[
            { n: '01', p: 'المخلفات الزراعية غير موثّقة ولا منظّمة، ولا تصل بسهولة إلى المشترين والمصنعين.', s: 'سجلّ للمخلفات بالصور ونوع المادة والكمية والجودة والموقع، مع اكتشاف الموردين.', icon: FileSearch, to: '/waste', cta: 'سجل المخلفات' },
            { n: '02', p: 'المخلفات المتاحة لا تتحول تلقائيًا إلى منتج قابل للتصنيع وجاهز للسياحة.', s: 'توصيات منتجات مدعومة بالذكاء الاصطناعي مع نماذج ثلاثية الأبعاد ومواصفات فنية وجداول كميات وواقع معزز.', icon: Boxes, to: '/products', cta: 'المنتجات والملفات' },
          ].map((x) => (
            <div key={x.n} className="card p-6 lg:p-7">
              <div className="flex items-center gap-3"><span className="font-editorial text-4xl text-gold">{x.n}</span><x.icon className="text-olive" /></div>
              <div className="mt-3"><div className="text-sm font-bold text-muted">المشكلة</div><p className="font-bold text-lg mt-1">{x.p}</p></div>
              <div className="mt-4 p-4 rounded-2xl bg-olive/6 border border-olive/15"><div className="text-sm font-bold text-olive">الحل</div><p className="mt-1">{x.s}</p></div>
              <Link to={x.to} className="inline-flex items-center gap-1 mt-4 font-bold text-olive hover:text-gold">{x.cta}<ArrowLeft size={16} /></Link>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-olive-deep text-white">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-14">
          <h2 className="text-2xl lg:text-3xl font-extrabold mb-2">رحلة الأثر</h2>
          <p className="text-white/70 mb-8">AGRICULTURAL WASTE → AI ANALYSIS → PRODUCT RECOMMENDATION → 3D DESIGN → AR → MANUFACTURING → TOURISM IMPACT</p>
          <ol className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {JOURNEY.map((j, i) => (
              <li key={j.t} className="rounded-2xl bg-white/6 border border-white/10 p-4">
                <div className="flex items-center justify-between"><j.icon className="text-gold" size={22} /><span className="text-white/40 font-editorial text-xl">{(i + 1).toLocaleString('ar-SA-u-nu-latn')}</span></div>
                <div className="font-bold mt-3 leading-6">{j.t}</div><div className="text-white/60 text-xs mt-1">{j.s}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 lg:px-6 py-14">
        <h2 className="text-2xl lg:text-3xl font-extrabold text-olive-deep mb-6">ثلاث بوابات متصلة</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { to: '/farmer', icon: Tractor, t: 'بوابة المزارع', s: 'صوّر المخلفات وسجّلها، واحصل على توصيات المنتجات، وتابع التوريد والنقاط والشهادة.' },
            { to: '/companies', icon: Building2, t: 'بوابة الشركات والوجهات السياحية', s: 'اكتشف المخلفات المتاحة، واحجز الدفعات، واطّلع على التصاميم والملفات الفنية، وعاين المنتج في موقعك.' },
            { to: '/tourist', icon: ScanLine, t: 'تجربة السائح', s: 'امسح رمز QR على المنتج المركّب لتعرف قصته والمادة الزراعية التي صُنع منها وأثره الموثّق.' },
          ].map((c) => (
            <Link key={c.to} to={c.to} className="card p-6 hover:border-olive group transition-colors">
              <span className="w-12 h-12 rounded-2xl bg-olive text-white grid place-items-center"><c.icon /></span>
              <div className="font-bold text-xl mt-4 text-olive-deep">{c.t}</div>
              <p className="text-muted mt-2">{c.s}</p>
              <span className="inline-flex items-center gap-1 mt-4 font-bold text-olive group-hover:text-gold">ادخل<ArrowLeft size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 lg:px-6 pb-14">
        <div className="flex items-end justify-between mb-6"><h2 className="text-2xl lg:text-3xl font-extrabold text-olive-deep">المنتجات الموصى بها</h2><Link to="/products" className="font-bold text-olive hover:text-gold inline-flex items-center gap-1">كل المنتجات<ArrowLeft size={16} /></Link></div>
        <div className="grid md:grid-cols-3 gap-4">
          {PRODUCTS.filter((p) => RECOMMENDED_CODES.includes(p.code)).map((p) => (
            <Link key={p.code} to={`/products/${p.id}`} className="card overflow-hidden hover:border-olive transition-colors">
              <div className="aspect-[16/10] bg-sand-soft">{p.image ? <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-muted">الصورة قيد الإعداد</div>}</div>
              <div className="p-4"><div className="text-xs font-bold text-gold">{p.categoryAr}</div><div className="font-bold text-lg text-olive-deep">{p.name}</div><p className="text-muted text-sm mt-1 line-clamp-2">{p.tagline}</p></div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
