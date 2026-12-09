import { Link } from 'react-router';
import { useState } from 'react';
import { Factory, ChevronLeft, ExternalLink, Box, Check, MessagesSquare, MapPin, UserRound } from 'lucide-react';
import { useApp, PROJECT_FLOW } from '../../state/AppState';
import { PageHeader, Section, Empty, Notice, SimBadge, DemoBadge } from '../../components/ui';
import { productById, fmtKg, fmtSAR, LOCATIONS } from '../../data/catalog';
import { PROJECT_LABEL as LABEL } from '../../components/status';
import { ChatDrawer } from '../../components/Chat';
import { DEMO_STORIES } from '../../data/demo';
import { storyUrl } from '../../lib/story';
import { fmtDate } from '../../lib/files';
import QR from '../../components/QR';


function Stepper({ status }) {
  const i = PROJECT_FLOW.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-1 mt-3" aria-label="مراحل المشروع">
      {PROJECT_FLOW.map((s, j) => (
        <li key={s} className="text-center">
          <div className={`h-1.5 rounded-full ${j <= i ? 'bg-olive' : 'bg-line'}`} />
          <div className={`text-[11px] mt-1 font-bold flex items-center justify-center gap-0.5 ${j === i ? 'text-olive' : 'text-muted'}`}>{j < i && <Check size={11} />}{LABEL[s]}</div>
        </li>
      ))}
    </ol>
  );
}

export default function Projects() {
  const { state, derived, actions, toast } = useApp();
  const mine = [...derived.orders].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const [chat, setChat] = useState(null);
  const threadFor = (o) => derived.threads.find((t) => t.projectId === o.id) || derived.threads.find((t) => t.clientId === o.clientId && t.product === o.product && !t.projectId);
  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة الشركة المصنّعة" title="طلبات العملاء" subtitle="طلبات التصنيع من المنشآت السياحية: الكميات والأسعار ومراحل التنفيذ، مع التواصل المباشر مع العميل وقصة منتج QR للزوار بعد التركيب."
        actions={<Link to="/company/inbox" className="btn btn-ghost"><MessagesSquare size={17} />رسائل العملاء</Link>} />
      {mine.length === 0 ? (
        <Empty icon={Factory} title="لا توجد طلبات بعد" text="تصل طلبات العملاء من بوابة العميل / الجهة السياحية." />
      ) : (
        <div className="space-y-4">
          {mine.map((pr) => {
            const p = pr.productObj || productById(pr.product);
            const th = pr.clientId && threadFor(pr);
            const inst = pr.installationId && state.installations.find((i) => i.id === pr.installationId);
            const sup = derived.companyRequests.filter((r) => (pr.supplyIds || []).includes(r.id));
            const url = inst && storyUrl(inst, { showFarm: false });
            return (
              <article key={pr.id} className="card p-4" data-project={pr.id}>
                <div className="flex gap-3">
                  {p?.image && <img src={p.image} alt="" className="w-24 h-16 rounded-xl object-cover shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-olive">{p?.name} × <span className="num">{pr.units}</span></div>
                    <div className="text-xs text-muted"><code className="ltr">{pr.id}</code> · {fmtDate(pr.createdAt)}</div>
                    <div className="text-xs mt-1 flex flex-wrap gap-x-3 gap-y-1">
                      {pr.clientName && <span className="inline-flex items-center gap-1"><UserRound size={12} className="text-gold" /><b>{pr.clientName}</b></span>}
                      <span className="inline-flex items-center gap-1"><MapPin size={12} className="text-gold" />{pr.site}{pr.district ? `، ${LOCATIONS[pr.district]?.ar || ''}` : ''}، {pr.city}</span>
                      <span className="num font-bold">{fmtSAR(pr.total)}</span>
                    </div>
                    {pr.notes && <p className="text-xs text-muted mt-1 line-clamp-2">ملاحظات العميل: {pr.notes}</p>}
                    {sup.length > 0 && <div className="text-xs mt-1">مصدر المادة: {sup.map((r) => <span key={r.id} className="chip bg-olive/8 text-olive me-1"><span className="ltr">{r.id}</span> <span className="num">{fmtKg(r.receivedKg)}</span></span>)}</div>}
                  </div>
                </div>
                <Stepper status={pr.status} />
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  {pr.status !== 'installed' && <button className="btn btn-ghost btn-sm" data-testid="advance-project" onClick={() => { actions.advanceProject(pr.id); toast('تم تحديث حالة المشروع (محاكاة)', 'info'); }}>الانتقال إلى «{LABEL[PROJECT_FLOW[PROJECT_FLOW.indexOf(pr.status) + 1]]}»<ChevronLeft size={14} /></button>}
                  {pr.status !== 'installed' && <SimBadge>تحديث الحالة محاكاة لسير العمل</SimBadge>}
                  <Link to={`/company/products/${p?.id}`} className="btn btn-ghost btn-sm">التصميم وملفات CAD</Link>
                  {pr.clientId && (
                    <button className="btn btn-ghost btn-sm" data-testid="order-chat" onClick={() => setChat(pr)}>
                      <MessagesSquare size={14} />محادثة العميل{th?.unread.manufacturer ? <span className="num bg-gold text-white rounded-full px-1.5 text-[11px]">{th.unread.manufacturer}</span> : null}
                    </button>
                  )}
                </div>
                {inst && (
                  <div className="mt-4 card-soft p-3 flex flex-wrap items-center gap-4">
                    <QR value={url} size={120} filename={`${inst.ref}.png`} onDownload={() => actions.qrPrinted()} />
                    <div className="text-sm flex-1 min-w-[200px]">
                      <div className="font-bold">قصة المنتج للزوار</div>
                      <p className="text-xs text-muted">يُطبع الرمز بجانب المنتج في الوجهة. تفتح الصفحة على أي هاتف دون تسجيل دخول، ولا تعرض بيانات شخصية للمزارعين.</p>
                      <a href={url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm mt-2"><ExternalLink size={14} />فتح القصة</a>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      <Section title="أمثلة تجريبية لقصص المنتجات" className="mt-10">
        <div className="grid sm:grid-cols-2 gap-3">
          {Object.values(DEMO_STORIES).map((s) => (
            <a key={s.id} href={`/story/${s.id}`} target="_blank" rel="noreferrer" className="card p-3 flex items-center gap-3 hover:border-olive">
              <img src={productById(s.product)?.image} alt="" className="w-20 h-14 rounded-lg object-cover" />
              <div className="text-sm"><div className="font-bold">{productById(s.product)?.name}</div><div className="text-xs text-muted">{s.site}</div><DemoBadge className="mt-1">وجهة خيالية</DemoBadge></div>
            </a>
          ))}
        </div>
      </Section>
      {chat && (() => {
        const th = threadFor(chat);
        return (
          <ChatDrawer open onClose={() => setChat(null)} title={`محادثة — ${chat.clientName}`} as="manufacturer"
            threadId={th?.id} threadKeyObj={{ clientId: chat.clientId, product: chat.product, projectId: chat.id }}
            subject={`${chat.productObj?.name} × ${chat.units} (${chat.id})`} />
        );
      })()}
      <Notice className="mt-2">مراحل المشروع في هذه النسخة تُحدَّث يدويًا لعرض سير العمل؛ لا يوجد ربط بمصنع أو جهة تنفيذ حقيقية.</Notice>
    </div>
  );
}
