import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { Check, X, MessageSquareReply, Truck, Handshake } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { PageHeader, Section, Empty, Modal, Notice } from '../../components/ui';
import RequestCard from '../../components/RequestCard';
import { fmtKg } from '../../data/catalog';

const GROUPS = [
  { id: 'pending', title: 'عروض بانتظار ردك' },
  { id: 'accepted', title: 'اتفاقيات بانتظار التسليم' },
  { id: 'delivered', title: 'تم التوريد — بانتظار تأكيد استلام الجهة' },
  { id: 'revision', title: 'طلبت عرضًا معدّلًا' },
  { id: 'completed', title: 'توريدات مكتملة' },
  { id: 'closed', title: 'مرفوضة أو ملغاة' },
];

export default function FarmerRequests() {
  const { derived, actions, toast } = useApp();
  const { hash } = useLocation();
  const [dlg, setDlg] = useState(null); // { kind: 'reject'|'revision', r }
  const [note, setNote] = useState('');
  const R = derived.farmerRequests;
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'center' }); }, [hash]);

  const accept = (r) => {
    const res = actions.accept(r.id);
    if (res.ok) toast(`تم قبول الطلب وإنشاء اتفاقية توريد — المتاح الآن ${fmtKg(res.remaining)}`);
    else if (res.reason === 'exceeds') toast(`لا يمكن القبول: الكمية المطلوبة أكبر من المتاح (${fmtKg(res.remaining)}). اطلب عرضًا معدّلًا.`, 'error');
    else toast('تعذّر قبول الطلب', 'error');
  };
  const submitDlg = () => {
    if (dlg.kind === 'revision' && !note.trim()) { toast('اكتب ما تريد تعديله في العرض', 'error'); return; }
    if (dlg.kind === 'reject') { actions.reject(dlg.r.id, note.trim()); toast('تم رفض الطلب — يبقى الإدراج متاحًا للجهات', 'info'); }
    else { actions.askRevision(dlg.r.id, note.trim()); toast('تم إرسال طلب العرض المعدّل للجهة', 'info'); }
    setDlg(null); setNote('');
  };

  const by = (g) => (g === 'closed' ? R.filter((r) => ['rejected', 'cancelled'].includes(r.status)) : R.filter((r) => r.status === g));

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة المزارعين" title="طلبات التوريد" subtitle="عروض الجهات على مخلفاتك. القبول ينشئ اتفاقية توريد ويخصم الكمية من المتاح، والرفض يبقي الإدراج متاحًا." />
      {R.length === 0 && <Empty icon={Handshake} title="لا توجد طلبات بعد" text="عندما تطلب جهة توريدًا من مخلفاتك يظهر العرض هنا." />}
      {GROUPS.map((g) => {
        const list = by(g.id);
        if (!list.length) return null;
        return (
          <Section key={g.id} title={`${g.title} (${list.length.toLocaleString('ar-SA-u-nu-latn')})`}>
            <div className="space-y-3">
              {list.map((r) => (
                <RequestCard key={r.id} r={r} party="farmer" highlight={hash === `#${r.id}`}>
                  {r.status === 'pending' && <>
                    <span className="text-xs text-muted w-full">المتاح حاليًا في الإدراج: <b className="num">{fmtKg(r.listing?.remaining)}</b></span>
                    <button className="btn btn-primary btn-sm" onClick={() => accept(r)} data-testid="accept"><Check size={15} />قبول</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setDlg({ kind: 'revision', r })} data-testid="ask-revision"><MessageSquareReply size={15} />طلب عرض معدّل</button>
                    <button className="btn btn-ghost btn-sm text-red-800" onClick={() => setDlg({ kind: 'reject', r })} data-testid="reject"><X size={15} />رفض</button>
                  </>}
                  {r.status === 'accepted' && <button className="btn btn-primary btn-sm" data-testid="mark-delivered" onClick={() => { actions.markDelivered(r.id); toast('تم تسجيل التوريد — بانتظار تأكيد الجهة للاستلام والوزن'); }}><Truck size={15} />تأكيد تسليم الشحنة (تم التوريد)</button>}
                  {r.status === 'completed' && r.points > 0 && <span className="text-sm text-olive font-bold">+<span className="num">{r.points}</span> نقطة أُضيفت للمحفظة</span>}
                </RequestCard>
              ))}
            </div>
          </Section>
        );
      })}
      <Notice className="mt-2">العروض والأسعار إرشادية ضمن نسخة تجريبية؛ لا توجد عقود أو مدفوعات حقيقية.</Notice>

      <Modal open={Boolean(dlg)} onClose={() => setDlg(null)} title={dlg?.kind === 'reject' ? 'رفض الطلب' : 'طلب عرض معدّل'}>
        {dlg && (
          <div className="space-y-3">
            <p className="text-sm">{dlg.r.company} — <span className="num">{fmtKg(dlg.r.kg)}</span></p>
            <label className="label" htmlFor="fr-note">{dlg.kind === 'reject' ? 'سبب الرفض (اختياري)' : 'ما المطلوب تعديله؟'}</label>
            <textarea id="fr-note" rows="3" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={dlg.kind === 'revision' ? 'مثال: أقترح 0.5 ريال/كجم، أو كمية 150 كجم فقط' : ''} />
            <div className="grid grid-cols-2 gap-2"><button className="btn btn-ghost" onClick={() => setDlg(null)}>إلغاء</button><button className="btn btn-primary" onClick={submitDlg} data-testid="dlg-submit">إرسال</button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
