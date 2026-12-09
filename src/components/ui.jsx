import { useEffect, useRef } from 'react';
import { X, FlaskConical, Info, CircleCheck, CircleAlert } from 'lucide-react';
import { Link } from 'react-router';

export function DemoBadge({ children = 'بيانات تجريبية', className = '' }) {
  return <span className={`chip bg-gold/12 text-[#8a6533] border border-gold/30 ${className}`}><FlaskConical size={13} />{children}</span>;
}
export function SimBadge({ children = 'محاكاة', className = '' }) {
  return <span className={`chip bg-sage/40 text-olive-deep border border-sage ${className}`}><Info size={13} />{children}</span>;
}
export function Tone({ tone = 'olive', children, className = '', ...rest }) {
  const t = {
    olive: 'bg-olive/10 text-olive border-olive/20', gold: 'bg-gold/12 text-[#8a6533] border-gold/30',
    muted: 'bg-line/60 text-muted border-line', red: 'bg-red-50 text-red-800 border-red-200',
  }[tone];
  return <span {...rest} className={`chip border ${t} ${className}`}>{children}</span>;
}

export function PageHeader({ eyebrow, title, subtitle, actions, children }) {
  return (
    <header className="mb-6 lg:mb-8">
      {eyebrow && <div className="text-gold font-bold text-sm mb-1 flex items-center gap-2"><span className="w-6 h-px bg-gold/70" aria-hidden="true" />{eyebrow}</div>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl lg:text-[2.4rem] font-semibold text-olive-deep leading-snug">{title}</h1>
          {subtitle && <p className="text-muted mt-2 max-w-3xl">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

export function Stat({ label, value, sub, icon: Icon, accent = false }) {
  return (
    <div className={`card p-4 lg:p-5 ${accent ? '!bg-olive text-white !border-olive' : ''}`}>
      <div className={`flex items-center gap-2 text-sm ${accent ? 'text-white/80' : 'text-muted'}`}>{Icon && <Icon size={16} />}{label}</div>
      <div className={`mt-1 text-2xl lg:text-3xl font-extrabold num ${accent ? 'text-white' : 'text-olive-deep'}`}>{value}</div>
      {sub && <div className={`text-xs mt-1 ${accent ? 'text-white/75' : 'text-muted'}`}>{sub}</div>}
    </div>
  );
}

export function Section({ title, action, children, className = '' }) {
  return (
    <section className={`mb-8 ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 mb-3">
          {title && <h2 className="text-lg lg:text-xl font-bold text-olive-deep">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ icon: Icon = Info, title, text, action }) {
  return (
    <div className="card-soft p-8 text-center">
      <Icon className="mx-auto text-gold" size={34} />
      <div className="font-bold mt-3 text-olive-deep">{title}</div>
      {text && <p className="text-muted text-sm mt-1 max-w-md mx-auto">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-ink/45 p-0 sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        className={`bg-sand-soft w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-line shadow-2xl`}>
        <div className="sticky top-0 bg-sand-soft/95 backdrop-blur flex items-center justify-between px-5 py-4 border-b border-line">
          <h3 className="font-bold text-olive-deep text-lg">{title}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="إغلاق"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Notice({ tone = 'info', title, children, className = '' }) {
  const s = {
    info: 'bg-sage/25 border-sage text-olive-deep', warn: 'bg-gold/10 border-gold/35 text-[#6e5129]', ok: 'bg-olive/8 border-olive/25 text-olive-deep',
  }[tone];
  const Icon = tone === 'ok' ? CircleCheck : tone === 'warn' ? CircleAlert : Info;
  return (
    <div className={`border rounded-2xl p-4 text-sm flex gap-3 ${s} ${className}`}>
      <Icon size={18} className="shrink-0 mt-0.5" />
      <div>{title && <div className="font-bold mb-0.5">{title}</div>}{children}</div>
    </div>
  );
}

export function Pill({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick}
      className={`chip border text-sm px-3 py-1.5 ${active ? 'bg-olive text-white border-olive' : 'bg-white text-ink border-line hover:border-olive'}`}>
      {children}
    </button>
  );
}

export function LinkCard({ to, icon: Icon, title, text }) {
  return (
    <Link to={to} className="card p-4 flex items-start gap-3 hover:border-olive transition-colors">
      <span className="w-10 h-10 rounded-xl bg-olive/10 text-olive grid place-items-center shrink-0"><Icon size={20} /></span>
      <span><span className="font-bold block text-olive-deep">{title}</span><span className="text-muted text-sm">{text}</span></span>
    </Link>
  );
}
