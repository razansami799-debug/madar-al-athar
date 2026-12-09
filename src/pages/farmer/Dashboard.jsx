import { Link } from 'react-router';
import { Camera, MapPin, Sprout, Scale, PackageCheck, Handshake, CheckCircle2, ArrowLeft, Recycle } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { Stat, Section, Empty } from '../../components/ui';
import { ListingBadge, RequestBadge } from '../../components/status';
import { WASTE_MATERIALS, fmtKg } from '../../data/catalog';
import { fmtDate } from '../../lib/files';

export function ListingRow({ l, to }) {
  return (
    <Link to={to} className="flex items-center gap-3 p-3 hover:bg-sand-soft">
      <img src={l.image} alt="" className="w-14 h-14 rounded-xl object-cover bg-sand-soft shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="font-bold text-sm truncate">{WASTE_MATERIALS[l.material]?.ar} · <span className="num">{fmtKg(l.quantity)}</span></div>
        <div className="text-xs text-muted"><span className="ltr">{l.id}</span> · {fmtDate(l.createdAt)} · المتاح <span className="num">{fmtKg(l.remaining)}</span></div>
      </div>
      <ListingBadge status={l.status} />
    </Link>
  );
}

export default function FarmerDashboard() {
  const { derived } = useApp();
  const p = derived.farmerProfile;
  const L = derived.myListings;
  const R = derived.farmerRequests;
  const registered = L.reduce((s, l) => s + l.quantity, 0);
  const available = L.reduce((s, l) => s + l.remaining, 0);
  const requested = R.filter((r) => ['pending', 'revision'].includes(r.status)).reduce((s, r) => s + r.kg, 0);
  const completed = derived.completedFarmer.length;
  const pending = R.filter((r) => r.status === 'pending');
  const supply = R.filter((r) => ['accepted', 'delivered', 'completed'].includes(r.status)).slice(0, 4);
  const place = derived.districtLabel(p);

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <div className="mb-5">
        <div className="text-gold font-bold text-sm">بوابة المزارع</div>
        <h1 className="text-2xl lg:text-3xl font-extrabold text-olive" data-testid="farmer-welcome">أهلًا، {p.name}</h1>
        <div className="flex flex-wrap gap-2 mt-2 text-sm">
          <span className="chip bg-white border border-line"><Sprout size={14} className="text-gold" />{p.farmName}</span>
          <span className="chip bg-white border border-line"><MapPin size={14} className="text-gold" />{place}، {p.city}</span>
          <Link to="/farmer/farms" className="chip bg-white border border-gold text-olive font-bold" data-testid="farms-chip"><Sprout size={14} className="text-gold" />مزارعي: <span className="num">{derived.farms.length}</span></Link>
        </div>
      </div>

      <section className="card !bg-olive !border-olive text-white p-5 lg:p-6 flex flex-col sm:flex-row sm:items-center gap-4 mb-6" aria-labelledby="primary-action">
        <span className="w-14 h-14 rounded-2xl bg-white/12 grid place-items-center shrink-0"><Camera size={28} /></span>
        <div className="flex-1">
          <h2 id="primary-action" className="text-xl font-extrabold">تسجيل مخلفات المزرعة</h2>
          <p className="text-white/80 text-sm mt-0.5">صوّر المخلفات، حدد نوعها وكميتها وجودتها، لتظهر مباشرة للجهات المصنّعة.</p>
        </div>
        <Link to="/farmer/register" className="btn bg-white text-olive hover:bg-sand"><Camera size={18} />تسجيل مخلفات جديدة</Link>
      </section>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <Stat icon={Scale} label="الكمية المسجلة" value={fmtKg(registered)} />
        <Stat icon={Recycle} label="المخلفات المتاحة" value={fmtKg(available)} />
        <Stat icon={Handshake} label="مطلوبة من الجهات" value={fmtKg(requested)} sub={pending.length ? `${pending.length} طلب بانتظار ردك` : undefined} />
        <Stat icon={PackageCheck} label="توريدات مكتملة" value={completed.toLocaleString('ar-SA-u-nu-latn')} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="آخر المخلفات المسجلة" action={<Link to="/farmer/waste" className="text-sm text-olive font-bold">الكل</Link>}>
          {L.length === 0 ? <Empty icon={Recycle} title="لم تسجّل مخلفات بعد" action={<Link to="/farmer/register" className="btn btn-primary btn-sm">تسجيل مخلفات</Link>} />
            : <div className="card divide-y divide-line">{L.slice(0, 3).map((l) => <ListingRow key={l.id} l={l} to={`/farmer/waste#${l.id}`} />)}</div>}
        </Section>

        <Section title="طلبات الشركات" action={<Link to="/farmer/requests" className="text-sm text-olive font-bold">كل الطلبات</Link>}>
          {pending.length === 0 ? <Empty icon={Handshake} title="لا توجد طلبات جديدة" text="ستظهر هنا عروض الجهات على مخلفاتك." /> : (
            <div className="card divide-y divide-line">
              {pending.map((r) => (
                <Link key={r.id} to={`/farmer/requests#${r.id}`} className="flex items-center gap-3 p-3 hover:bg-sand-soft">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate">{r.company}</div>
                    <div className="text-xs text-muted">يطلب <span className="num">{fmtKg(r.kg)}</span> من {WASTE_MATERIALS[r.listing?.material]?.ar} · <span className="ltr">{r.listingId}</span></div>
                  </div>
                  <span className="btn btn-ghost btn-sm">مراجعة<ArrowLeft size={14} /></span>
                </Link>
              ))}
            </div>
          )}
        </Section>
      </div>

      <Section title="حالة التوريد">
        {supply.length === 0 ? <Empty icon={CheckCircle2} title="لا توجد اتفاقيات توريد بعد" /> : (
          <div className="card divide-y divide-line">
            {supply.map((r) => (
              <div key={r.id} className="p-3 flex flex-wrap items-center gap-3 text-sm">
                <div className="flex-1 min-w-0">
                  <div className="font-bold truncate">{r.company}</div>
                  <div className="text-xs text-muted"><span className="ltr">{r.agreement?.ref}</span> · {WASTE_MATERIALS[r.listing?.material]?.ar} <span className="num">{fmtKg(r.receivedKg ?? r.kg)}</span>{r.demo ? ' · تجريبي' : ''}</div>
                </div>
                <RequestBadge status={r.status} />
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
