import { ExternalLink, QrCode } from 'lucide-react';
import QR from './QR';
import MadarLogo from './MadarLogo';
import { storyUrl } from '../lib/story';
import { useApp } from '../state/AppState';

export const TAGLINE = 'من حصادٍ مضى، إلى أثرٍ يُرى.';

/** Printable tourist QR story card for an installed product. */
export default function StoryCard({ installation, product, site, className = '' }) {
  const { actions } = useApp();
  if (!installation) {
    return (
      <div className={`card p-5 flex items-center gap-4 ${className}`} data-testid="story-card-pending">
        <span className="w-14 h-14 rounded-2xl border border-dashed border-gold text-gold grid place-items-center shrink-0"><QrCode size={26} /></span>
        <div className="text-sm">
          <div className="font-bold text-olive">بطاقة قصة المنتج للزوار</div>
          <p className="text-muted">تُصدر بطاقة QR تلقائيًا عند اكتمال التركيب، ليتعرّف الزوار على رحلة المنتج من مزارع المدينة.</p>
        </div>
      </div>
    );
  }
  const url = storyUrl(installation, { showFarm: false });
  return (
    <div className={`rounded-3xl border border-gold bg-white overflow-hidden ${className}`} data-testid="story-card">
      <div className="grid sm:grid-cols-[auto_1fr]">
        <div className="bg-[linear-gradient(160deg,#FBF8F1,#F1E9D8)] p-5 grid place-items-center">
          <QR value={url} size={132} filename={`${installation.ref || 'madar-story'}.png`} onDownload={() => actions.qrPrinted()} />
        </div>
        <div className="p-5 flex flex-col">
          <MadarLogo variant="compact" height={26} />
          <p className="text-gold font-bold text-lg mt-3 leading-snug" data-testid="story-card-tagline">{TAGLINE}</p>
          <p className="text-sm text-olive font-bold mt-2">{product?.name}</p>
          <p className="text-xs text-muted">{site || installation.site} · صُنع من مخلفات نخيل مزارع المدينة المنورة</p>
          <p className="text-xs text-muted mt-2">امسح الرمز لتعرف قصة المنتج — تفتح على أي هاتف دون تسجيل، ولا تعرض بيانات شخصية للمزارعين.</p>
          <div className="mt-auto pt-3 flex flex-wrap gap-2">
            <a href={url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><ExternalLink size={14} />معاينة صفحة القصة</a>
            {installation.ref && <span className="chip bg-sand-soft border border-line ltr text-[11px]">{installation.ref}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
