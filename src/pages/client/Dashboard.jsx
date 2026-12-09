import { Link } from 'react-router';
import { ShoppingBag, Recycle, Hotel, Hammer, ScanLine, MessagesSquare, TreePalm, MapPin } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { Stat, Section, Empty, DemoBadge } from '../../components/ui';
import { PRODUCTS } from '../../data/catalog';
import { impactOf } from '../../lib/recommend';
import StoryCard, { TAGLINE } from '../../components/StoryCard';
import { OrderCard, useOrderChat } from './Orders';

const n = (v) => Math.round(v).toLocaleString('ar-SA-u-nu-latn');
const rawKg = (p) => Object.values(p?.raw || {}).reduce((s, v) => s + (Number(v) || 0), 0) || p?.spec?.raw_jareed || 0;

export function venueEsg(orders) {
  const live = orders.filter((o) => ['manufacturing', 'installed'].includes(o.status));
  const installed = orders.filter((o) => o.status === 'installed');
  const kg = live.reduce((s, o) => s + rawKg(o.productObj) * (o.units || 1), 0);
  const hours = live.reduce((s, o) => s + (o.productObj?.spec?.cost?.labour_hours || 0) * (o.units || 1), 0);
  return { kg, hours, installedUnits: installed.reduce((s, o) => s + (o.units || 1), 0), palms: impactOf(kg).palmsEquivalent };
}

export default function ClientDashboard() {
  const { derived, state } = useApp();
  const vp = derived.clientProfile;
  const orders = [...derived.clientOrders].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const esg = venueEsg(orders);
  const active = orders.filter((o) => o.status !== 'installed');
  const installed = orders.find((o) => o.status === 'installed' && o.installation);
  const chat = useOrderChat();
  const featured = PRODUCTS.filter((p) => p.category === 'furniture').concat(PRODUCTS.filter((p) => p.category !== 'furniture')).slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <div className="mb-5">
        <div className="text-gold font-bold text-sm">بوابة العميل / الجهة السياحية</div>
        <h1 className="text-2xl lg:text-3xl font-extrabold text-olive" data-testid="client-welcome">{vp.orgName}</h1>
        <div className="text-sm text-muted flex items-center gap-1"><MapPin size={14} className="text-gold" />{vp.venueType} · {derived.districtLabel(vp)}، المدينة المنورة</div>
      </div>

      <section className="card !bg-olive !border-olive text-white p-5 lg:p-6 flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <span className="w-14 h-14 rounded-2xl bg-white/12 grid place-items-center shrink-0"><ShoppingBag size={28} /></span>
        <div className="flex-1">
          <h2 className="text-xl font-extrabold">أثاث ومظلات تراثية من نخيل المدينة</h2>
          <p className="text-white/80 text-sm mt-0.5">استعرض المنتجات بنموذج ثلاثي الأبعاد، حدّد الكمية وموقع منشأتك، وتابع التصنيع حتى التركيب.</p>
        </div>
        <Link to="/client/catalog" className="btn bg-white text-olive hover:bg-sand"><ShoppingBag size={18} />تصفّح الكتالوج</Link>
      </section>

      <Section title={<span className="flex items-center gap-2">مؤشرات الاستدامة لمنشأتكم (ESG) <DemoBadge>تقديرية</DemoBadge></span>}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" data-testid="client-esg">
          <Stat icon={Recycle} label="مخلفات نخيل أُعيد توظيفها" value={`${n(esg.kg)} كجم`} sub={`≈ مخلفات ${n(esg.palms)} نخلة/سنة`} accent />
          <Stat icon={Hotel} label="منتجات مُركّبة في المنشأة" value={n(esg.installedUnits)} sub={`${n(orders.length)} طلب إجمالًا`} />
          <Stat icon={Hammer} label="ساعات عمل حرفي محلي" value={n(esg.hours)} sub="من جداول العمالة للمنتجات" />
          <Stat icon={ScanLine} label="مسحات QR من الزوار" value={n(state.qr?.scans || 0)} sub="عدّاد تجريبي في هذا المتصفح" />
        </div>
        <p className="text-[11px] text-muted mt-2">تُحسب من الطلبات قيد التصنيع والمُركّبة × كميات المواد الخام في جداول الكميات لكل منتج. أرقام إرشادية تحتاج تحققًا قبل استخدامها في تقارير رسمية.</p>
      </Section>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_380px] gap-5">
        <Section title="الطلبات النشطة" action={<Link to="/client/orders" className="text-sm text-olive font-bold">كل الطلبات</Link>}>
          {active.length === 0
            ? <Empty icon={ShoppingBag} title="لا توجد طلبات نشطة" action={<Link to="/client/catalog" className="btn btn-primary btn-sm">طلب منتج</Link>} />
            : <div className="space-y-3">{active.slice(0, 3).map((o) => <OrderCard key={o.id} o={o} onChat={chat.open} unread={chat.threadFor(o)?.unread.client || 0} />)}</div>}
        </Section>
        <div>
          <Section title="بطاقة قصة المنتج للزوار">
            {installed
              ? <StoryCard installation={installed.installation} product={installed.productObj} site={installed.site} />
              : <StoryCard installation={null} />}
          </Section>
          <Section title="المحادثات" action={<Link to="/client/messages" className="text-sm text-olive font-bold">الرسائل</Link>}>
            <div className="card divide-y divide-line">
              {derived.clientThreads.slice(0, 3).map((t) => (
                <Link key={t.id} to={`/client/messages?t=${t.id}`} className="p-3 flex items-center gap-3 hover:bg-sand-soft text-sm">
                  <span className="w-9 h-9 rounded-xl border border-gold text-gold grid place-items-center shrink-0"><MessagesSquare size={16} /></span>
                  <div className="flex-1 min-w-0"><div className="font-bold truncate">{t.subject || derived.manufacturerName}</div><div className="text-xs text-muted truncate">{t.last?.text}</div></div>
                  {t.unread.client > 0 && <span className="min-w-6 h-6 px-1.5 rounded-full bg-gold text-white text-xs font-bold grid place-items-center num">{t.unread.client}</span>}
                </Link>
              ))}
              {!derived.clientThreads.length && <div className="p-4 text-sm text-muted">لا توجد محادثات بعد.</div>}
            </div>
          </Section>
        </div>
      </div>

      <Section title="منتجات مقترحة لمنشأتكم" action={<Link to="/client/catalog" className="text-sm text-olive font-bold">الكتالوج</Link>}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {featured.map((p) => (
            <Link key={p.code} to={`/client/catalog/${p.id}`} className="card overflow-hidden hover:border-olive group">
              <div className="aspect-[4/3] bg-sand-soft overflow-hidden">{(p.images.studio || p.image) && <img src={p.images.studio || p.image} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}</div>
              <div className="p-3"><div className="text-[11px] text-gold font-bold">{p.categoryAr}</div><div className="text-sm font-bold text-olive leading-snug">{p.name}</div></div>
            </Link>
          ))}
        </div>
      </Section>

      <p className="text-center text-gold font-bold mt-8 flex items-center justify-center gap-2"><TreePalm size={16} />{TAGLINE}</p>
      {chat.drawer}
    </div>
  );
}
