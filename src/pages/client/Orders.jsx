import { useState } from 'react';
import { Link } from 'react-router';
import { Check, MessagesSquare, MapPin, CalendarDays, ShoppingBag, ClipboardCheck, Hammer, Hotel } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { LOCATIONS, fmtSAR, leadTime } from '../../data/catalog';
import { PageHeader, Empty, Notice } from '../../components/ui';
import { CLIENT_STAGES, clientStage, ProjectBadge } from '../../components/status';
import { ChatDrawer } from '../../components/Chat';
import StoryCard from '../../components/StoryCard';
import { fmtDate } from '../../lib/files';

const ICONS = [ClipboardCheck, Hammer, Hotel];

export function OrderTracker({ status, className = '' }) {
  const i = clientStage(status);
  return (
    <ol className={`grid grid-cols-3 gap-1 ${className}`} aria-label="تتبع الطلب" data-testid="order-tracker" data-stage={CLIENT_STAGES[i].id}>
      {CLIENT_STAGES.map((s, j) => {
        const I = ICONS[j];
        const done = j < i || (j === i && status === 'installed');
        const cur = j === i;
        return (
          <li key={s.id} className="relative flex flex-col items-center text-center" aria-current={cur ? 'step' : undefined}>
            {j > 0 && <span className={`absolute top-4 left-1/2 w-full h-0.5 ${j <= i ? 'bg-olive' : 'bg-line'}`} aria-hidden="true" />}
            <span className={`relative z-10 w-8 h-8 rounded-full grid place-items-center border ${done ? 'bg-olive border-olive text-white' : cur ? 'bg-white border-olive text-olive ring-4 ring-olive/10' : 'bg-white border-line text-muted'}`}>
              {done ? <Check size={15} /> : <I size={15} />}
            </span>
            <span className={`text-[11px] sm:text-xs mt-1 font-bold ${cur ? 'text-olive' : 'text-muted'}`}>{s.ar}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function useOrderChat() {
  const { derived } = useApp();
  const [chat, setChat] = useState(null);
  const threadFor = (o) => derived.clientThreads.find((t) => t.projectId === o.id) || derived.clientThreads.find((t) => t.product === o.product && !t.projectId);
  const drawer = chat && (() => {
    const th = threadFor(chat);
    return (
      <ChatDrawer open onClose={() => setChat(null)} title="تواصل مع المصنع / طلب تعديل خاص" as="client"
        threadId={th?.id} threadKeyObj={{ clientId: chat.clientId, product: chat.product, projectId: chat.id }}
        subject={`${chat.productObj?.name} × ${chat.units} (${chat.id})`} />
    );
  })();
  return { open: setChat, drawer, threadFor };
}

export function OrderCard({ o, onChat, unread = 0 }) {
  const p = o.productObj;
  return (
    <article className="card p-4" data-order={o.id} data-testid="client-order">
      <div className="flex gap-3">
        {(p?.images?.studio || p?.image) && <img src={p.images.studio || p.image} alt="" className="w-20 h-16 rounded-xl object-cover bg-sand-soft shrink-0" />}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2">
            <div className="font-bold text-olive flex-1 min-w-0 truncate">{p?.name} × <span className="num">{o.units}</span></div>
            <ProjectBadge status={o.status} client />
          </div>
          <div className="text-xs text-muted mt-0.5"><code className="ltr">{o.id}</code> · {fmtDate(o.createdAt)}</div>
          <div className="text-xs mt-1 flex flex-wrap gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1"><MapPin size={12} className="text-gold" />{o.site}{o.district ? `، ${LOCATIONS[o.district]?.ar || ''}` : ''}</span>
            <span className="inline-flex items-center gap-1"><CalendarDays size={12} className="text-gold" />{leadTime(p)}</span>
            <span className="num font-bold">{fmtSAR(o.total)}</span>
          </div>
        </div>
      </div>
      <OrderTracker status={o.status} className="mt-4" />
      <div className="flex flex-wrap gap-2 mt-4">
        <button className="btn btn-ghost btn-sm" onClick={() => onChat(o)} data-testid="order-contact">
          <MessagesSquare size={15} />تواصل مع المصنع / طلب تعديل خاص{unread ? <span className="num bg-gold text-white rounded-full px-1.5 text-[11px]">{unread}</span> : null}
        </button>
        <Link to={`/client/catalog/${p?.id}`} className="btn btn-ghost btn-sm">المنتج 3D</Link>
      </div>
      {o.status === 'installed' && <StoryCard installation={o.installation} product={p} site={o.site} className="mt-4" />}
    </article>
  );
}

export default function ClientOrders() {
  const { derived } = useApp();
  const chat = useOrderChat();
  const orders = [...derived.clientOrders].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة العميل / الجهة السياحية" title="طلباتي وتتبع التنفيذ"
        subtitle="تابع كل طلب: قيد المراجعة ← جاري التصنيع ← تم التركيب، وتواصل مع المصنع لأي تعديل خاص."
        actions={<Link to="/client/catalog" className="btn btn-primary"><ShoppingBag size={17} />طلب منتج جديد</Link>} />
      {orders.length === 0 ? (
        <Empty icon={ShoppingBag} title="لا توجد طلبات بعد" text="اختر منتجًا من الكتالوج وحدّد الكمية وموقع منشأتك." action={<Link to="/client/catalog" className="btn btn-primary btn-sm">تصفّح الكتالوج</Link>} />
      ) : (
        <div className="space-y-4">{orders.map((o) => <OrderCard key={o.id} o={o} onChat={chat.open} unread={chat.threadFor(o)?.unread.client || 0} />)}</div>
      )}
      <Notice className="mt-6">تُحدَّث مراحل الطلب من بوابة الشركة المصنّعة (محاكاة لسير العمل). الأسعار تقديرية من جداول الكميات وليست عرض سعر ملزمًا، ولا يوجد دفع إلكتروني حقيقي.</Notice>
      {chat.drawer}
    </div>
  );
}
