import { useState } from 'react';
import { Link } from 'react-router';
import { PackageCheck, Pencil, X, Handshake, Send } from 'lucide-react';
import { useApp } from '../../state/AppState';
import { PageHeader, Section, Empty, Modal, Notice } from '../../components/ui';
import RequestCard from '../../components/RequestCard';
import { fmtKg } from '../../data/catalog';
import { TRANSPORT } from '../../lib/supply';

const GROUPS = [
  { id: 'delivered', title: 'وصلت الشحنة — أكّدوا الاستلام والوزن' },
  { id: 'revision', title: 'طلب المزارع عرضًا معدّلًا' },
  { id: 'pending', title: 'بانتظار موافقة المزارع' },
  { id: 'accepted', title: 'اتفاقيات بانتظار تسليم المزارع' },
  { id: 'completed', title: 'توريدات مكتملة' },
  { id: 'closed', title: 'مرفوضة أو ملغاة' },
];

export default function CompanyRequests() {
  const { derived, actions, toast } = useApp();
  const [receipt, setReceipt] = useState(null);
  const [kg, setKg] = useState('');
  const [rev, setRev] = useState(null);
  const [rv, setRv] = useState({ kg: '', price: '', transport: 'company' });
  const R = derived.companyRequests;
  const by = (g) => (g === 'closed' ? R.filter((r) => ['rejected', 'cancelled'].includes(r.status)) : R.filter((r) => r.status === g));

  const confirm = () => {
    const k = Number(kg);
    if (!(k > 0) || k > receipt.kg) { toast(`أدخل وزنًا بين 1 و ${receipt.kg} كجم`, 'error'); return; }
    const r = actions.confirmReceipt(receipt.id, k);
    toast(receipt.listing?.mine && r?.points ? `اكتمل التوريد — أُضيفت ${r.points} نقطة لمحفظة المزارع` : 'اكتمل التوريد وسُجّل الوزن المستلم');
    setReceipt(null);
  };
  const submitRev = () => {
    const k = Number(rv.kg); const p = Number(rv.price);
    const max = (rev.listing?.remaining ?? 0);
    if (!(k > 0) || k > max) { toast(`الكمية يجب أن تكون بين 1 و ${max} كجم`, 'error'); return; }
    if (!(p >= 0) || rv.price === '') { toast('أدخل قيمة العرض', 'error'); return; }
    actions.companyRevise(rev.id, { kg: k, price: p, transport: rv.transport });
    toast('تم إرسال العرض المعدّل للمزارع');
    setRev(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <PageHeader eyebrow="بوابة الشركة المصنّعة" title="طلبات التوريد" subtitle="تتبّع طلباتكم من الإرسال حتى اكتمال التوريد. يكتمل التوريد بتأكيدكم للاستلام والوزن الفعلي."
        actions={<Link to="/company/market" className="btn btn-primary"><Send size={17} />طلب توريد جديد</Link>} />
      {R.length === 0 && <Empty icon={Handshake} title="لا توجد طلبات بعد" action={<Link to="/company/market" className="btn btn-primary btn-sm">استعراض المخلفات المتاحة</Link>} />}
      {GROUPS.map((g) => {
        const list = by(g.id);
        if (!list.length) return null;
        return (
          <Section key={g.id} title={`${g.title} (${list.length.toLocaleString('ar-SA-u-nu-latn')})`}>
            <div className="space-y-3">
              {list.map((r) => (
                <RequestCard key={r.id} r={r} party="company">
                  {r.status === 'delivered' && <button className="btn btn-primary btn-sm" data-testid="confirm-receipt" onClick={() => { setReceipt(r); setKg(String(r.kg)); }}><PackageCheck size={15} />تأكيد الاستلام والوزن</button>}
                  {r.status === 'revision' && <button className="btn btn-primary btn-sm" onClick={() => { setRev(r); setRv({ kg: String(Math.min(r.kg, r.listing?.remaining ?? r.kg)), price: String(r.price), transport: r.transport }); }}><Pencil size={15} />تقديم عرض معدّل</button>}
                  {['pending', 'revision'].includes(r.status) && <button className="btn btn-ghost btn-sm" onClick={() => { actions.companyCancel(r.id); toast('تم إلغاء الطلب', 'info'); }}><X size={15} />إلغاء الطلب</button>}
                  {r.status === 'accepted' && <span className="text-xs text-muted">بانتظار تأكيد المزارع لتسليم الشحنة.</span>}
                </RequestCard>
              ))}
            </div>
          </Section>
        );
      })}
      <Notice className="mt-2">نسخة عرض تجريبية: لا توجد عقود أو مدفوعات أو جهات نقل حقيقية.</Notice>

      <Modal open={Boolean(receipt)} onClose={() => setReceipt(null)} title="تأكيد الاستلام والوزن">
        {receipt && (
          <div className="space-y-3 text-sm">
            <p>الاتفاقية <code className="ltr">{receipt.agreement?.ref}</code> — الكمية المتفق عليها <b className="num">{fmtKg(receipt.kg)}</b>.</p>
            <label className="label" htmlFor="rc-kg">الوزن الفعلي المستلم (كجم)</label>
            <input id="rc-kg" type="number" min="1" max={receipt.kg} className="input num" value={kg} onChange={(e) => setKg(e.target.value)} />
            <p className="text-xs text-muted">إن كان الوزن أقل من المتفق عليه يعود الفرق إلى الكمية المتاحة في إدراج المزارع. تُحتسب مكافأة المزارع على الوزن المستلم.</p>
            <div className="grid grid-cols-2 gap-2"><button className="btn btn-ghost" onClick={() => setReceipt(null)}>إلغاء</button><button className="btn btn-primary" onClick={confirm} data-testid="receipt-submit">تأكيد واكتمال التوريد</button></div>
          </div>
        )}
      </Modal>
      <Modal open={Boolean(rev)} onClose={() => setRev(null)} title="عرض معدّل">
        {rev && (
          <div className="space-y-3 text-sm">
            {rev.farmerNote && <Notice>طلب المزارع: {rev.farmerNote}</Notice>}
            <div><label className="label" htmlFor="rv-kg">الكمية (كجم) — المتاح <span className="num">{fmtKg(rev.listing?.remaining)}</span></label><input id="rv-kg" type="number" className="input num" value={rv.kg} onChange={(e) => setRv({ ...rv, kg: e.target.value })} /></div>
            <div><label className="label" htmlFor="rv-p">قيمة العرض الإرشادية (ريال)</label><input id="rv-p" type="number" className="input num" value={rv.price} onChange={(e) => setRv({ ...rv, price: e.target.value })} /></div>
            <div><label className="label" htmlFor="rv-t">النقل</label><select id="rv-t" className="input" value={rv.transport} onChange={(e) => setRv({ ...rv, transport: e.target.value })}>{Object.entries(TRANSPORT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div className="grid grid-cols-2 gap-2"><button className="btn btn-ghost" onClick={() => setRev(null)}>إلغاء</button><button className="btn btn-primary" onClick={submitRev}>إرسال العرض</button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
