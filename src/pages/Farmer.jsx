import { Link } from 'react-router';
import { Camera, Recycle, Box, Wallet, ShieldCheck, Truck, MapPin, BadgeCheck, Scale, Leaf, ArrowLeft, Sprout } from 'lucide-react';
import { useApp } from '../state/AppState';
import { PageHeader, Stat, Section, DemoBadge, LinkCard, Tone, Empty } from '../components/ui';
import { WASTE_MATERIALS, QUALITIES, LOCATIONS, fmtKg } from '../data/catalog';
import { recommend, impactOf } from '../lib/recommend';
import { fmtDate } from '../lib/files';

export const STATUS = {
  available: { ar: 'متاحة للحجز', tone: 'olive' },
  reserved: { ar: 'محجوزة — بانتظار التسليم', tone: 'gold' },
  delivered: { ar: 'سُلّمت — بانتظار تأكيد الوزن', tone: 'gold' },
  verified: { ar: 'توريد موثّق', tone: 'olive' },
};

export default function Farmer() {
  const { state, derived } = useApp();
  const f = state.farmer;
  const latest = state.records.find((r) => r.status === 'available') || state.records[0];
  const recs = latest ? recommend({ material: latest.material, quantity: latest.quantity, quality: latest.quality }) : [];
  const impact = impactOf(derived.verifiedKg);
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة المزارع" title={`أهلًا، ${f.name}`} subtitle="سجّل مخلفات النخيل في مزرعتك، واعرف ما يمكن أن تصبح عليه، وتابع توريدك ومكافآتك."
        actions={<Link to="/farmer/register" className="btn btn-primary"><Camera size={18} />تسجيل مخلفات جديدة</Link>}>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="chip bg-white border border-line"><MapPin size={14} className="text-gold" />{f.locationLabel}</span>
          <span className="chip bg-white border border-line"><Sprout size={14} className="text-gold" />{f.farm}</span>
          <DemoBadge>DEMO DATA — ملف مزارع تجريبي</DemoBadge>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <Stat label="رصيد المكافآت" value={`${state.wallet.balance.toLocaleString('ar-SA-u-nu-latn')} نقطة`} icon={Wallet} accent />
        <Stat label="المخلفات المسجّلة" value={fmtKg(derived.registeredKg)} sub={`${state.records.length.toLocaleString('ar-SA-u-nu-latn')} سجلًا`} icon={Recycle} />
        <Stat label="الكمية الموثّقة" value={fmtKg(derived.verifiedKg)} sub="بعد الاستلام والوزن" icon={Scale} />
        <Stat label="التوريدات المكتملة" value={derived.deliveries.toLocaleString('ar-SA-u-nu-latn')} sub={impact.palmsEquivalent ? `≈ مخلفات ${Math.round(impact.palmsEquivalent).toLocaleString('ar-SA-u-nu-latn')} نخلة سنويًا` : ''} icon={BadgeCheck} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Section title="الإجراءات">
            <div className="grid sm:grid-cols-2 gap-3">
              <LinkCard to="/farmer/waste" icon={Recycle} title="مخلفاتي" text="كل السجلات وحالاتها" />
              <LinkCard to="/products" icon={Box} title="التصاميم ثلاثية الأبعاد" text="المنتجات التي يمكن صنعها من مخلفاتك" />
              <LinkCard to="/wallet" icon={Wallet} title="محفظتي" text="النقاط والقسائم والسجل" />
              <LinkCard to="/certificate" icon={ShieldCheck} title="شهادة الاستدامة" text="تُصدر من التوريدات الموثّقة فقط" />
              <LinkCard to="/farmer/waste#supply" icon={Truck} title="سجل التوريد" text="الحجوزات والتسليم والتأكيد" />
            </div>
          </Section>

          <Section title="آخر السجلات" action={<Link to="/farmer/waste" className="text-olive font-bold text-sm inline-flex items-center gap-1">عرض الكل<ArrowLeft size={14} /></Link>}>
            {state.records.length === 0 ? (
              <Empty title="لا توجد سجلات بعد" text="ابدأ بتصوير مخلفات النخيل في مزرعتك." action={<Link className="btn btn-primary" to="/farmer/register">تسجيل مخلفات</Link>} />
            ) : (
              <div className="space-y-2">
                {state.records.slice(0, 4).map((r) => (
                  <div key={r.id} className="card p-3 flex items-center gap-3">
                    <img src={r.image} alt="" className="w-14 h-14 rounded-xl object-cover bg-sand-soft" />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold">{WASTE_MATERIALS[r.material]?.ar} · <span className="num">{fmtKg(r.quantity)}</span></div>
                      <div className="text-xs text-muted">{QUALITIES[r.quality]?.ar} · {LOCATIONS[r.location]?.ar} · {fmtDate(r.createdAt)}</div>
                    </div>
                    <Tone tone={STATUS[r.status]?.tone}>{STATUS[r.status]?.ar}</Tone>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </div>

        <aside>
          <Section title="منتجات متاحة لمخلفاتك">
            {latest ? (
              <div className="card p-4">
                <div className="text-sm text-muted">بناءً على: <b className="text-ink">{WASTE_MATERIALS[latest.material]?.ar} {fmtKg(latest.quantity)}</b></div>
                <div className="space-y-2 mt-3">
                  {recs.map((r) => (
                    <Link to={`/products/${r.product.id}`} key={r.product.code} className="flex items-center gap-3 p-2 rounded-xl hover:bg-sand-soft">
                      <img src={r.product.image} alt="" className="w-14 h-10 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0"><div className="font-bold text-sm truncate">{r.product.name}</div><div className="text-xs text-muted">{r.status.ar}</div></div>
                      <span className="chip bg-olive/10 text-olive num">{r.score}</span>
                    </Link>
                  ))}
                </div>
                <Link to={`/farmer/recommendations/${latest.id}`} className="btn btn-ghost btn-sm w-full mt-3">تفاصيل التوصية والحساب</Link>
              </div>
            ) : <Empty title="سجّل مخلفات لتظهر التوصيات" />}
          </Section>
          <Section title="مساهمتك في الاستدامة">
            <div className="card p-4 text-sm">
              <div className="flex items-center gap-2 font-bold text-olive"><Leaf size={16} />{fmtKg(impact.divertedKg)} مخلفات موثّقة حُوّلت إلى مواد</div>
              <p className="text-muted mt-2">{impact.note}</p>
            </div>
          </Section>
        </aside>
      </div>
    </div>
  );
}
