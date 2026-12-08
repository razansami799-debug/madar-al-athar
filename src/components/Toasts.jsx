import { CircleCheck, CircleAlert, Info } from 'lucide-react';
import { useApp } from '../state/AppState';

export default function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="fixed z-[80] bottom-24 lg:bottom-6 inset-x-0 flex flex-col items-center gap-2 px-4 pointer-events-none" aria-live="polite">
      {toasts.map((t) => {
        const Icon = t.tone === 'error' ? CircleAlert : t.tone === 'info' ? Info : CircleCheck;
        const cls = t.tone === 'error' ? 'bg-red-700' : t.tone === 'info' ? 'bg-ink' : 'bg-olive';
        return (
          <div key={t.id} className={`toast-in pointer-events-auto ${cls} text-white rounded-2xl px-4 py-3 shadow-xl flex items-center gap-2 max-w-md text-sm font-medium`}>
            <Icon size={18} className="shrink-0" />{t.message}
          </div>
        );
      })}
    </div>
  );
}
