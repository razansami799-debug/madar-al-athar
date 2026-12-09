import { useSearchParams } from 'react-router';
import { MessagesSquare, Inbox as InboxIcon, ArrowRight } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { productById } from '../../data/catalog';
import { PageHeader, Empty } from '../../components/ui';
import { ChatPanel } from '../../components/Chat';

const short = (iso) => (iso ? new Date(iso).toLocaleDateString('ar-SA-u-nu-latn', { day: 'numeric', month: 'short' }) : '');

/** Thread list + chat panel. Used by the manufacturer inbox and the client messages page. */
export function ThreadInbox({ as, threads, emptyText }) {
  const [sp, setSp] = useSearchParams();
  const sel = sp.get('t');
  const active = threads.find((t) => t.id === sel) || null;
  const open = (id) => setSp(id ? { t: id } : {}, { replace: true });
  if (!threads.length) return <Empty icon={InboxIcon} title="لا توجد محادثات" text={emptyText} />;
  return (
    <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-4 items-start">
      <ul className={`card divide-y divide-line overflow-hidden ${active ? 'hidden lg:block' : ''}`} data-testid="thread-list">
        {threads.map((t) => {
          const p = productById(t.product);
          const n = t.unread[as];
          const on = active?.id === t.id;
          return (
            <li key={t.id}>
              <button type="button" onClick={() => open(t.id)} data-testid="thread-item" aria-current={on ? 'true' : undefined}
                className={`w-full text-start p-3 flex gap-3 items-center ${on ? 'bg-sand-soft' : 'hover:bg-sand-soft/60'}`}>
                {p?.images?.studio || p?.image
                  ? <img src={p.images.studio || p.image} alt="" className="w-11 h-11 rounded-xl object-cover bg-sand-soft shrink-0" />
                  : <span className="w-11 h-11 rounded-xl border border-gold text-gold grid place-items-center shrink-0"><MessagesSquare size={18} /></span>}
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2"><b className="text-sm truncate flex-1">{as === 'client' ? (t.subject || p?.name) : t.clientName}</b><span className="text-[11px] text-muted shrink-0">{short(t.last?.at)}</span></span>
                  <span className="block text-xs text-muted truncate">{as === 'client' ? '' : `${p?.name || ''} · `}{t.last?.text}</span>
                </span>
                {n > 0 && <span className="min-w-6 h-6 px-1.5 rounded-full bg-gold text-white text-xs font-bold grid place-items-center num shrink-0">{n}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {active ? (
        <div>
          <button type="button" className="lg:hidden btn btn-ghost btn-sm mb-2" onClick={() => open(null)}><ArrowRight size={15} />كل المحادثات</button>
          <ChatPanel key={active.id} as={as} threadId={active.id} className="h-[min(640px,calc(100dvh-220px))]" />
        </div>
      ) : (
        <div className="hidden lg:grid card min-h-[420px] place-items-center text-muted text-sm"><span className="flex flex-col items-center gap-2"><MessagesSquare size={28} className="text-gold" />اختر محادثة لعرضها</span></div>
      )}
    </div>
  );
}

export default function CompanyInbox() {
  const { derived } = useApp();
  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة الشركة المصنّعة" title="رسائل العملاء والطلبات الخاصة"
        subtitle="استفسارات المنشآت السياحية وطلبات التعديل الخاصة على المنتجات والطلبات النشطة." />
      <ThreadInbox as="manufacturer" threads={derived.threads} emptyText="تظهر هنا رسائل العملاء عند تواصلهم من بوابة العميل." />
    </div>
  );
}
