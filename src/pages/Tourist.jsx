import { Link } from 'react-router';
import { QrCode, ScanLine, BookOpen, ShieldCheck, Smartphone } from 'lucide-react';
import { useApp } from '../state/AppState';
import { DEMO_STORIES } from '../data/demo';
import { productById, PRODUCTS, fmtKg } from '../data/catalog';
import { PageHeader, Section, Notice, DemoBadge, Empty } from '../components/ui';
import { storyUrl } from '../lib/story';
import QR from '../components/QR';

function StoryCard({ inst, url }) {
  const p = productById(inst.product);
  const path = url.replace(window.location.origin, '');
  return (
    <div className="card overflow-hidden flex flex-col sm:flex-row">
      {p?.image && <img src={p.image} alt={p.name} className="sm:w-56 h-44 sm:h-auto object-cover" loading="lazy" />}
      <div className="p-4 flex-1">
        <div className="text-xs text-gold font-bold">{inst.region}</div>
        <div className="font-bold text-lg text-olive-deep">{p?.name}</div>
        <div className="text-sm text-muted">{inst.site}</div>
        <div className="text-sm mt-1">{inst.verified ? <>صُنع من <b className="num">{fmtKg(inst.kg)}</b> من مخلفات نخيل موثّقة</> : 'مواد غير مرتبطة بتوريد موثّق'}</div>
        {inst.demo && <DemoBadge className="mt-2" />}
        <div className="flex flex-wrap gap-2 mt-3">
          <Link to={path} className="btn btn-primary btn-sm"><BookOpen size={15} />صفحة القصة</Link>
          {p?.available3D && <Link to={`/ar/${p.id}`} className="btn btn-gold btn-sm"><ScanLine size={15} />شاهده بالواقع المعزز</Link>}
        </div>
      </div>
      <div className="p-4 grid place-items-center border-t sm:border-t-0 sm:border-s border-line bg-white">
        <QR value={url} size={132} filename={`madar-story-${inst.ref}.png`} />
      </div>
    </div>
  );
}

export default function Tourist() {
  const { state } = useApp();
  const demo = Object.values(DEMO_STORIES);
  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة السائح" title="امسح الرمز… واكتشف أثر النخلة"
        subtitle="يجد الزائر رمز QR على المنتج في الموقع السياحي، فيفتح صفحة تروي رحلة المادة من المزرعة إلى المنتج، مع عرض ثلاثي الأبعاد وواقع معزز." />
      <div className="grid sm:grid-cols-3 gap-3 mb-8">
        {[{ i: QrCode, t: 'امسح الرمز', d: 'بكاميرا الهاتف — لا يحتاج تطبيقًا.' }, { i: BookOpen, t: 'اقرأ القصة', d: 'المنطقة، المادة، الكمية الموثّقة، والمنتج.' }, { i: ScanLine, t: 'جرّبه بالواقع المعزز', d: 'ضع المنتج بمقاسه الحقيقي حيث تقف.' }].map(({ i: I, t, d }) => (
          <div key={t} className="card p-4 flex gap-3"><span className="w-10 h-10 rounded-xl bg-gold/15 text-[#8a6533] grid place-items-center shrink-0"><I size={20} /></span><div><div className="font-bold">{t}</div><div className="text-sm text-muted">{d}</div></div></div>
        ))}
      </div>
      <Section title="قصص تجريبية جاهزة">
        <div className="space-y-3">{demo.map((s) => <StoryCard key={s.id} inst={s} url={storyUrl(s, {})} />)}</div>
      </Section>
      <Section title="تركيبات أكّدتها في هذا المتصفح">
        {state.installations.length === 0
          ? <Empty icon={QrCode} title="لا توجد تركيبات بعد" text="أكّد تركيب منتج من بوابة الشركات لإنشاء قصة ورمز QR خاص به." action={<Link to="/companies" className="btn btn-primary btn-sm">بوابة الشركات</Link>} />
          : <div className="space-y-3">{state.installations.map((i) => <StoryCard key={i.id} inst={{ ...i, demo: true }} url={storyUrl(i, { showFarm: state.settings.storyShowFarm })} />)}</div>}
      </Section>
      <Section title="جرّب المنتجات بالواقع المعزز">
        <div className="flex gap-3 overflow-x-auto pb-2">
          {PRODUCTS.filter((p) => p.available3D).map((p) => (
            <Link key={p.code} to={`/ar/${p.id}`} className="card shrink-0 w-48 overflow-hidden">
              <img src={p.image} alt="" className="w-full h-28 object-cover" loading="lazy" />
              <div className="p-2 text-sm font-bold flex items-center gap-1"><Smartphone size={14} className="text-gold" />{p.name}</div>
            </Link>
          ))}
        </div>
      </Section>
      <Notice tone="ok" title="الخصوصية"><ShieldCheck size={14} className="inline" /> صفحات القصص لا تعرض اسم المزارع أو رقمه أو موقع مزرعته الدقيق — المنطقة العامة فقط. يمكن للجهة إظهار اسم المزرعة فقط إذا فعّلت ذلك صراحةً في الإعدادات.</Notice>
    </div>
  );
}
