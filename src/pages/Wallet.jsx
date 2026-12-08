import { useState } from 'react';
import { Link } from 'react-router';
import { Wallet as WalletIcon, Truck, Sprout, Ticket, Copy, CheckCircle2, Download, ArrowDownLeft, ArrowUpRight, Award, Gift } from 'lucide-react';
import { useApp } from '../state/AppState';
import { REWARDS } from '../data/demo';
import { PageHeader, Stat, Section, Tone, Modal, Notice, Empty, DemoBadge } from '../components/ui';
import { POINTS_RULE } from '../lib/recommend';
import { downloadCSV, fmtDate } from '../lib/files';
import QR from '../components/QR';

const ICONS = { Truck, Sprout, Ticket };

export default function Wallet() {
  const { state, actions, toast } = useApp();
  const { wallet } = state;
  const [confirm, setConfirm] = useState(null);
  const [issued, setIssued] = useState(null);
  const earned = wallet.transactions.filter((t) => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
  const spent = wallet.transactions.filter((t) => t.type === 'debit').reduce((s, t) => s + t.amount, 0);

  const redeem = () => {
    const r = actions.redeem(confirm.id);
    if (r.ok) {
      setIssued({ code: r.code, reward: confirm });
      toast(`تم الاستبدال — خُصم ${confirm.cost} نقطة`);
    } else {
      const msg = { balance: 'رصيدك غير كافٍ لهذه المكافأة', duplicate: 'لديك قسيمة نشطة لهذه المكافأة. استخدمها أولًا.', busy: 'جارٍ معالجة طلب سابق…', unknown: 'مكافأة غير معروفة' }[r.reason];
      toast(msg, 'error');
    }
    setConfirm(null);
  };

  const copy = async (code) => { try { await navigator.clipboard.writeText(code); toast('تم نسخ الرمز'); } catch { toast('تعذّر النسخ', 'error'); } };

  const exportCSV = () => downloadCSV(wallet.transactions, [
    { label: 'date', key: 'date' }, { label: 'type', key: 'type' }, { label: 'points', get: (t) => (t.type === 'debit' ? -t.amount : t.amount) },
    { label: 'description', key: 'ar' }, { label: 'reference', key: 'ref' },
  ], 'madar-wallet-history.csv');

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-8">
      <PageHeader eyebrow="بوابة المزارع" title="محفظة المكافآت"
        subtitle="النقاط تُضاف فعليًا بعد توثيق الاستلام بالوزن فقط، وتُخصم عند الاستبدال. لا يمكن أن يصبح الرصيد سالبًا."
        actions={<><Link to="/certificate" className="btn btn-ghost"><Award size={17} />شهادة المساهمة</Link><button className="btn btn-ghost" onClick={exportCSV}><Download size={17} />CSV</button></>}>
        <DemoBadge className="mt-3">المكافآت ومقدّموها تجريبيون — القسائم غير قابلة للصرف فعليًا</DemoBadge>
      </PageHeader>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        <Stat icon={WalletIcon} label="الرصيد الحالي" value={`${wallet.balance.toLocaleString('ar-SA-u-nu-latn')} نقطة`} accent />
        <Stat icon={ArrowDownLeft} label="إجمالي المكتسب" value={earned.toLocaleString('ar-SA-u-nu-latn')} />
        <Stat icon={ArrowUpRight} label="إجمالي المستبدل" value={spent.toLocaleString('ar-SA-u-nu-latn')} />
      </div>

      <Section title="استبدال النقاط">
        <div className="grid md:grid-cols-3 gap-3">
          {REWARDS.map((r) => {
            const Icon = ICONS[r.icon] || Gift;
            const active = wallet.vouchers.some((v) => v.reward === r.id && v.status === 'active');
            const enough = wallet.balance >= r.cost;
            return (
              <div key={r.id} className="card p-4 flex flex-col">
                <div className="flex items-center justify-between"><span className="w-11 h-11 rounded-2xl bg-olive/10 text-olive grid place-items-center"><Icon size={22} /></span><span className="font-extrabold text-xl text-olive-deep num">{r.cost} <span className="text-sm font-bold">نقطة</span></span></div>
                <div className="font-bold mt-3">{r.ar}</div>
                <p className="text-sm text-muted mt-1 flex-1">{r.desc}</p>
                {active ? <button className="btn btn-ghost mt-3" disabled>لديك قسيمة نشطة</button>
                  : <button className="btn btn-primary mt-3" disabled={!enough} onClick={() => setConfirm(r)}>{enough ? 'استبدال' : `ينقصك ${(r.cost - wallet.balance).toLocaleString('ar-SA-u-nu-latn')} نقطة`}</button>}
              </div>
            );
          })}
        </div>
        <Notice className="mt-3">{POINTS_RULE} مكافأة التوريد الموثّق: مثال 250 كجم سعف بجودة ممتازة = 200 نقطة.</Notice>
      </Section>

      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="قسائمي">
          {wallet.vouchers.length === 0 ? <Empty icon={Ticket} title="لا توجد قسائم بعد" /> : (
            <div className="space-y-2">
              {wallet.vouchers.map((v) => (
                <div key={v.id} className="card p-3">
                  <div className="flex items-center justify-between gap-2"><div className="font-bold">{v.ar}</div><Tone tone={v.status === 'active' ? 'olive' : 'muted'}>{v.status === 'active' ? 'نشطة' : 'مستخدمة'}</Tone></div>
                  <div className="flex items-center gap-2 mt-2">
                    <code className="ltr font-bold tracking-wider bg-sand-soft border border-line rounded-lg px-2 py-1">{v.code}</code>
                    <button className="btn btn-ghost btn-sm !px-2" onClick={() => copy(v.code)} aria-label="نسخ"><Copy size={15} /></button>
                    <span className="text-xs text-muted ms-auto">{fmtDate(v.createdAt)}</span>
                  </div>
                  {v.status === 'active' && <div className="flex gap-2 mt-2">
                    <button className="btn btn-ghost btn-sm" onClick={() => setIssued({ code: v.code, reward: v })}>عرض QR</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => { actions.useVoucher(v.id); toast('تم تعليم القسيمة كمستخدمة', 'info'); }}><CheckCircle2 size={15} />تعليم كمستخدمة</button>
                  </div>}
                </div>
              ))}
            </div>
          )}
        </Section>
        <Section title="سجل العمليات">
          <div className="card divide-y divide-line">
            {wallet.transactions.map((t) => (
              <div key={t.id} className="p-3 flex items-center gap-3">
                <span className={`w-9 h-9 rounded-xl grid place-items-center ${t.type === 'credit' ? 'bg-olive/10 text-olive' : 'bg-gold/15 text-[#8a6533]'}`}>{t.type === 'credit' ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</span>
                <div className="flex-1 min-w-0"><div className="text-sm font-bold truncate">{t.ar}</div><div className="text-xs text-muted">{fmtDate(t.date)}{t.ref ? <> · <span className="ltr">{t.ref}</span></> : null}</div></div>
                <div className={`font-extrabold num ${t.type === 'credit' ? 'text-olive' : 'text-[#8a6533]'}`}>{t.type === 'credit' ? '+' : '−'}{t.amount.toLocaleString('ar-SA-u-nu-latn')}</div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Modal open={Boolean(confirm)} onClose={() => setConfirm(null)} title="تأكيد الاستبدال">
        {confirm && (
          <div className="space-y-3 text-sm">
            <p>سيتم خصم <b className="num">{confirm.cost}</b> نقطة مقابل «{confirm.ar}».</p>
            <div className="card-soft p-3 num">الرصيد الحالي {wallet.balance} ← بعد الاستبدال <b>{wallet.balance - confirm.cost}</b></div>
            <div className="grid grid-cols-2 gap-2"><button className="btn btn-ghost" onClick={() => setConfirm(null)}>إلغاء</button><button className="btn btn-primary" onClick={redeem}>تأكيد</button></div>
          </div>
        )}
      </Modal>
      <Modal open={Boolean(issued)} onClose={() => setIssued(null)} title="قسيمتك">
        {issued && (
          <div className="text-center space-y-3">
            <div className="font-bold">{issued.reward.ar}</div>
            <div className="flex justify-center"><QR value={`MADAR-VOUCHER:${issued.code}`} size={200} filename={`${issued.code}.png`} /></div>
            <code className="ltr block text-lg font-extrabold tracking-widest">{issued.code}</code>
            <button className="btn btn-ghost btn-sm" onClick={() => copy(issued.code)}><Copy size={15} />نسخ الرمز</button>
            <p className="text-xs text-muted">قسيمة تجريبية: الرمز فريد داخل محفظتك، ولا يوجد مقدّم خدمة حقيقي يصرفها.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
