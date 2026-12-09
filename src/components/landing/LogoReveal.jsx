import { forwardRef } from 'react';
import gsap from 'gsap';
import { RIBBON_PATH, LOGO_W, LOGO_H } from './logoPath';

/**
 * The official logo, split into its own pixel layers (ribbon / emblem / wordmark —
 * together they are exactly the supplied artwork, nothing is redrawn). The ribbon
 * is revealed through a mask stroked along the ribbon's fitted centreline, then the
 * emblem and the name appear, and the untouched full logo image settles on top.
 */
const LogoReveal = forwardRef(function LogoReveal({ className = '', alt = 'شعار مدار الأثر — Madar Al-Athar' }, ref) {
  return (
    <div ref={ref} className={`relative ${className}`} style={{ aspectRatio: `${LOGO_W} / ${LOGO_H}` }}>
      <svg viewBox={`0 0 ${LOGO_W} ${LOGO_H}`} className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true" focusable="false">
        <defs>
          <mask id="lr-ribbon-mask" maskUnits="userSpaceOnUse" x="-60" y="-60" width={LOGO_W + 120} height={LOGO_H + 120}>
            <path data-lr="mask" d={RIBBON_PATH} fill="none" stroke="#fff" strokeWidth="132" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1 1" strokeDashoffset="0" />
          </mask>
        </defs>
        <image data-lr="ribbon" href="/brand/anim/logo-ribbon.webp" width={LOGO_W} height={LOGO_H} mask="url(#lr-ribbon-mask)" />
        <path data-lr="tracer" d={RIBBON_PATH} fill="none" stroke="#B5894C" strokeWidth="4" strokeLinecap="round" pathLength="1" strokeDasharray="0.06 1" strokeDashoffset="0.06" opacity="0" />
        <image data-lr="emblem" href="/brand/anim/logo-emblem.webp" width={LOGO_W} height={LOGO_H} />
        <image data-lr="wordmark" href="/brand/anim/logo-wordmark.webp" width={LOGO_W} height={LOGO_H} />
      </svg>
      <img data-lr="final" src="/brand/madar-logo-full.webp" alt={alt} width={LOGO_W} height={LOGO_H} className="absolute inset-0 w-full h-full" fetchPriority="high" />
    </div>
  );
});
export default LogoReveal;

/** Reveal timeline for a mounted LogoReveal (≈2.1 s). */
export function logoTimeline(root) {
  const q = (k) => root.querySelector(`[data-lr="${k}"]`);
  const tl = gsap.timeline();
  tl.set(q('final'), { opacity: 0 })
    .set(q('mask'), { attr: { 'stroke-dashoffset': 1 } })
    .set(q('emblem'), { opacity: 0, y: 18 })
    .set(q('wordmark'), { opacity: 0, y: 10 })
    .to(q('tracer'), { opacity: 1, duration: 0.15 }, 0)
    .to(q('tracer'), { attr: { 'stroke-dashoffset': -0.94 }, duration: 1.35, ease: 'power2.inOut' }, 0)
    .to(q('mask'), { attr: { 'stroke-dashoffset': 0 }, duration: 1.35, ease: 'power2.inOut' }, 0.04)
    .to(q('tracer'), { opacity: 0, duration: 0.3 }, 1.15)
    .to(q('emblem'), { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.95)
    .to(q('wordmark'), { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 1.35)
    .to(q('final'), { opacity: 1, duration: 0.3, ease: 'none' }, 1.95);
  return tl;
}
