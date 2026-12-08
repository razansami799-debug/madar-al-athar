// Official Madar Al-Athar logo. Only crops of the supplied artwork are used
// (no redrawing or recolouring). On dark surfaces the logo sits on a sand badge.
const SRC = {
  full: '/brand/madar-logo-full.webp',
  symbol: '/brand/madar-logo-symbol.webp',
  symbolSm: '/brand/madar-logo-symbol-sm.webp',
  wordmark: '/brand/madar-logo-wordmark.webp',
  certificate: '/brand/madar-logo-certificate.png',
};

export default function MadarLogo({ variant = 'compact', className = '', onDark = false, height }) {
  const wrap = onDark ? 'bg-sand rounded-2xl px-3 py-2' : '';
  if (variant === 'full') {
    return (
      <span className={`inline-block ${wrap} ${className}`}>
        <img src={SRC.full} alt="شعار مدار الأثر — Madar Al-Athar" style={{ height: height || 220 }} className="w-auto" />
      </span>
    );
  }
  if (variant === 'certificate') {
    return <img src={SRC.certificate} alt="شعار مدار الأثر" className={className} style={{ height: height || 260 }} />;
  }
  if (variant === 'symbol') {
    return (
      <span className={`inline-block ${wrap} ${className}`}>
        <img src={SRC.symbol} alt="رمز مدار الأثر" style={{ height: height || 48 }} className="w-auto" />
      </span>
    );
  }
  if (variant === 'mobile') {
    return (
      <span className={`inline-flex items-center gap-2 ${wrap} ${className}`}>
        <img src={SRC.symbolSm} alt="" aria-hidden="true" style={{ height: height || 30 }} className="w-auto" />
        <span className="font-bold text-olive-deep text-lg leading-none">مدار الأثر</span>
      </span>
    );
  }
  // compact: symbol + official wordmark crop side by side
  return (
    <span className={`inline-flex items-center gap-1 ${wrap} ${className}`} aria-label="مدار الأثر — Madar Al-Athar">
      <img src={SRC.symbol} alt="" aria-hidden="true" style={{ height: height || 40 }} className="w-auto" />
      <img src={SRC.wordmark} alt="مدار الأثر Madar Al-Athar" style={{ height: (height || 40) * 0.95 }} className="w-auto" />
    </span>
  );
}
