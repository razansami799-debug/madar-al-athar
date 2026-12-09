import { useEffect, useMemo, useRef, useState } from 'react';
import { Send, X, MessagesSquare, Factory, Hotel, Info } from 'lucide-react';
import { useApp, threadKey } from '../state/AppState';
import { productById } from '../data/catalog';

const time = (iso) => new Date(iso).toLocaleString('ar-SA-u-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const QUICK = {
  client: ['هل يمكن تعديل المقاسات؟', 'نرغب بإضافة شعار المنشأة', 'ما موعد التركيب المتاح؟', 'نحتاج عرض سعر للكمية'],
  manufacturer: ['شكرًا، نراجع الطلب ونعود إليكم اليوم.', 'نعم، التعديل ممكن وسنرسل الرسومات المحدّثة.', 'موعد التركيب المقترح الأسبوع القادم.', 'سنرسل عينة للاعتماد قبل التصنيع.'],
};

/**
 * Conversation between a tourism client and the manufacturer.
 * `as` = 'client' | 'manufacturer'. Pass `threadId` for an existing thread, or
 * `threadKeyObj` ({ clientId, product, projectId }) to open/create one on first message.
 * Stored in the shared demo state (this browser only); another tab of the same
 * browser receives the message instantly through the storage event.
 */
export function ChatPanel({ as, threadId, threadKeyObj, subject, className = '', compact = false }) {
  const { derived, actions, toast } = useApp();
  const [text, setText] = useState('');
  const list = useRef(null);
  const thread = useMemo(() => {
    if (threadId) return derived.threads.find((t) => t.id === threadId) || null;
    if (threadKeyObj) return derived.threads.find((t) => threadKey(t) === threadKey(threadKeyObj)) || null;
    return null;
  }, [derived.threads, threadId, threadKeyObj]);
  const me = as;
  const otherName = as === 'client' ? derived.manufacturerName : thread?.clientName || 'العميل';
  const prod = productById(thread?.product || threadKeyObj?.product);

  const unread = thread?.unread?.[me] || 0;
  useEffect(() => { if (thread && unread > 0) actions.readThread(thread.id, me); }, [thread, unread, me, actions]);
  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [thread?.messages?.length]);

  const send = (value) => {
    const v = (value ?? text).trim();
    if (!v) return;
    actions.sendMessage({ threadId: thread?.id, key: thread ? undefined : threadKeyObj, subject, from: me, text: v });
    setText('');
    if (!thread) toast('أُرسلت الرسالة — تظهر الآن في صندوق رسائل المصنع (في هذا المتصفح)', 'info');
  };

  return (
    <div className={`flex flex-col min-h-0 ${className}`} data-testid="chat-panel">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-line bg-sand-soft/70">
        <span className="w-10 h-10 rounded-full bg-olive text-white grid place-items-center shrink-0">{as === 'client' ? <Factory size={18} /> : <Hotel size={18} />}</span>
        <div className="min-w-0 flex-1">
          <div className="font-bold text-olive truncate">{otherName}</div>
          <div className="text-xs text-muted truncate">{thread?.subject || subject || 'محادثة جديدة'}{prod ? ` · ${prod.code} ${prod.name}` : ''}</div>
        </div>
        <span className="flex items-center gap-1 text-[11px] text-olive"><span className="w-2 h-2 rounded-full bg-[#6c8a3c] pulse-soft" />مباشر</span>
      </div>

      <div ref={list} className={`flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-2.5 bg-[linear-gradient(180deg,#FFFDF8,#FAF6EC)] ${compact ? 'min-h-[220px]' : 'min-h-[300px]'}`} aria-live="polite" data-testid="chat-messages">
        {!thread?.messages?.length && (
          <div className="text-center text-sm text-muted py-8">
            <MessagesSquare className="mx-auto text-gold mb-2" />
            {as === 'client' ? 'اكتب للمصنع عن المقاسات أو الشعار أو موعد التركيب.' : 'لا توجد رسائل بعد.'}
          </div>
        )}
        {thread?.messages?.map((m) => {
          const mine = m.from === me;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${mine ? 'bg-olive text-white rounded-br-md' : 'bg-white border border-line text-ink rounded-bl-md'}`} data-from={m.from}>
                <div className="whitespace-pre-wrap leading-6">{m.text}</div>
                <div className={`text-[10px] mt-0.5 ${mine ? 'text-white/70' : 'text-muted'}`}>{time(m.at)}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-line bg-white p-2.5">
        <div className="flex gap-1.5 overflow-x-auto pb-2 no-print">
          {QUICK[me].map((q) => <button key={q} type="button" className="chip bg-sand-soft border border-line text-olive shrink-0 hover:border-gold" onClick={() => send(q)}>{q}</button>)}
        </div>
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <label htmlFor={`chat-in-${me}`} className="sr-only">اكتب رسالة</label>
          <textarea id={`chat-in-${me}`} rows={1} className="input resize-none flex-1 !min-h-[44px] max-h-32" placeholder="اكتب رسالتك…" value={text}
            onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} data-testid="chat-input" />
          <button type="submit" className="btn btn-primary !px-3.5" disabled={!text.trim()} aria-label="إرسال" data-testid="chat-send"><Send size={18} className="-scale-x-100" /></button>
        </form>
        <p className="text-[10.5px] text-muted mt-1.5 flex items-center gap-1"><Info size={11} className="text-gold shrink-0" />نسخة تجريبية: المحادثة محفوظة في هذا المتصفح وتظهر فورًا في بوابة {as === 'client' ? 'المصنع' : 'العميل'} على المتصفح نفسه فقط.</p>
      </div>
    </div>
  );
}

/** Slide-in drawer (from the left in RTL) holding a ChatPanel. */
export function ChatDrawer({ open, onClose, title = 'تواصل مع المصنع', ...panel }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="absolute inset-0 bg-olive-deep/35 backdrop-blur-[2px] drawer-fade" aria-label="إغلاق" onClick={onClose} />
      <aside className="absolute inset-y-0 left-0 w-full sm:w-[440px] bg-white shadow-2xl flex flex-col drawer-in border-e border-gold" data-testid="chat-drawer">
        <div className="flex items-center justify-between px-4 h-14 border-b border-line">
          <h2 className="font-bold text-olive flex items-center gap-2"><MessagesSquare size={18} className="text-gold" />{title}</h2>
          <button type="button" className="btn btn-ghost btn-sm !px-2.5" onClick={onClose} aria-label="إغلاق المحادثة"><X size={18} /></button>
        </div>
        <ChatPanel {...panel} className="flex-1" />
      </aside>
    </div>
  );
}
