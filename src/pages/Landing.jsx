import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import gsap from 'gsap';
import { ArrowLeft } from 'lucide-react';
import LogoReveal, { logoTimeline } from '../components/landing/LogoReveal';
import { useApp } from '../state/AppState';
import { PORTALS } from '../components/Layout';

export const INTRO_KEY = 'madar:intro-seen';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG = '/img/landing/v3-';
const set = (name, widths) => widths.map((w) => `${IMG}${name}-${w}.webp ${w}w`).join(', ');

/* Licensed photograph (CC BY-SA 4.0) — the credit is shown on the page, see FARM_CREDIT. */
export const FARM_CREDIT = {
  author: 'وكالة الأنباء السعودية (واس)',
  source: 'https://commons.wikimedia.org/wiki/File:%D9%85%D8%B2%D8%A7%D8%B1%D8%B9_%D8%A7%D9%84%D9%86%D8%AE%D9%8A%D9%84_%D8%A8%D9%85%D9%86%D8%B7%D9%82%D8%A9_%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D9%88%D8%B1%D8%A9_%D8%BA%D8%B1%D8%A8_%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9_(2026).jpg',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.ar',
};

const PORTAL_CARDS = [
  {
    kind: 'farmer',
    n: '٠١',
    eyebrow: 'للمزارعين وملاك المزارع',
    title: 'بوابة المزارعين',
    copy: 'مخلفات مزرعتك، بداية فرصة جديدة.',
    cta: 'الدخول إلى بوابة المزارعين',
    media: [{ srcSet: set('farm-portrait', [640, 1000, 1500]), src: `${IMG}farm-portrait-1000.webp`, chip: 'مزرعة نخيل · منطقة المدينة المنورة' }],
  },
  {
    kind: 'company',
    n: '٠٢',
    eyebrow: 'للمصانع والشركات والجهات',
    title: 'بوابة الجهات والشركات',
    copy: 'اكتشف فرص التوريد وصناعة الأثر.',
    cta: 'الدخول إلى بوابة الجهات والشركات',
    media: [
      { srcSet: set('p02-dining-portrait', [600, 900]), src: `${IMG}p02-dining-portrait-900.webp`, chip: 'P02 · مظلة شجرة الجريد' },
      { srcSet: set('p01-dining-portrait', [600, 900]), src: `${IMG}p01-dining-portrait-900.webp`, chip: 'P01 · مظلة السعفة المنسوجة' },
    ],
  },
];

/** Arabic text is split by words only, so letter joining is never broken. */
function Words({ text }) {
  // The space sits between the masks: a trailing space inside an inline-block collapses.
  return text.split(' ').flatMap((w, i) => [
    i ? ' ' : null,
    <span key={i} className="word-mask"><span data-word>{w}</span></span>,
  ]).filter(Boolean);
}

/**
 * The infinity that ties the two portals together: a lemniscate whose two loops sit
 * in the crowns of the two arches and cross in the gap between them. It is rebuilt
 * from the arches' real positions whenever the layout changes.
 */
function lemniscate(a, b) {
  // Layout boxes (offset*), not getBoundingClientRect: transforms from the intro or hover must not move the motif.
  const box = (el) => ({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });
  const ra = box(a); const rb = box(b);
  const left = ra.left < rb.left ? ra : rb;
  const right = left === ra ? rb : ra;
  const w = Math.min(left.width, right.width);
  const h = Math.min(left.height, right.height);
  const d = ((right.left + right.width / 2) - (left.left + left.width / 2)) / 2;
  return {
    A: Math.min(d * 1.8, d + w / 2 - 12),
    B: Math.min(w * 0.34, h * 0.15) / 0.3536,
    w, h, top: Math.min(left.top, right.top), mid: left.left + left.width / 2 + d,
    stacked: Math.abs(ra.top - rb.top) > 4,
  };
}

function InfinityMotif({ portals }) {
  const svg = useRef(null);
  useEffect(() => {
    const nav = portals.current;
    const el = svg.current;
    if (!nav || !el) return undefined;
    const draw = () => {
      const cards = nav.querySelectorAll('[data-portal]');
      if (cards.length < 2) return;
      const L = lemniscate(cards[0], cards[1]);
      // Side by side only: if the arches ever stack, the motif is hidden.
      el.style.display = L.stacked ? 'none' : '';
      if (L.stacked) return;
      const X0 = L.mid;
      const Y0 = L.top + Math.min(L.w * 0.9, L.h * 0.34);
      let d = '';
      for (let i = 0; i <= 200; i += 1) {
        const t = (i / 200) * Math.PI * 2;
        const s = Math.sin(t); const c = Math.cos(t); const k = 1 + s * s;
        d += `${i ? 'L' : 'M'}${(X0 + (L.A * c) / k).toFixed(1)},${(Y0 + (L.B * s * c) / k).toFixed(1)}`;
      }
      el.setAttribute('viewBox', `0 0 ${nav.clientWidth} ${nav.clientHeight}`);
      el.querySelectorAll('path').forEach((p) => p.setAttribute('d', `${d}Z`));
      const node = el.querySelector('[data-inf-node]');
      node.setAttribute('cx', X0.toFixed(1)); node.setAttribute('cy', Y0.toFixed(1));
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [portals]);

  return (
    <svg ref={svg} className="infinity" aria-hidden="true" focusable="false" data-infinity>
      <defs>
        <filter id="inf-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4" /></filter>
      </defs>
      <path className="inf-shadow" fill="none" />
      <path className="inf-base" fill="none" pathLength="1" strokeDasharray="1 1" strokeDashoffset="0" data-inf-base />
      <path className="inf-comet inf-glow" fill="none" pathLength="1" filter="url(#inf-glow)" />
      <path className="inf-comet" fill="none" pathLength="1" />
      <path className="inf-comet inf-comet-2" fill="none" pathLength="1" />
      <circle className="inf-node" r="3.2" data-inf-node />
    </svg>
  );
}

function PortalCard({ c, onChoose }) {
  const move = (e) => {
    if (!window.matchMedia('(pointer: fine)').matches || reducedMotion()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--px', `${((0.5 - x) * 18).toFixed(2)}px`);
    el.style.setProperty('--py', `${((0.5 - y) * 14).toFixed(2)}px`);
    el.style.setProperty('--lx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--ly', `${(y * 100).toFixed(1)}%`);
  };
  const leave = (e) => { const s = e.currentTarget.style; s.setProperty('--px', '0px'); s.setProperty('--py', '0px'); };
  const many = c.media.length > 1;

  return (
    <Link to={`/login/${c.kind}`} onClick={onChoose(c.kind)} onMouseMove={move} onMouseLeave={leave}
      className={`portal portal-${c.kind}`} data-portal data-testid={`role-${c.kind}`}>
      <span className="portal-arch" aria-hidden="true">
        <span className="portal-media">
          <span className="portal-kb">
            {c.media.map((m, i) => (
              <img key={m.src} src={m.src} srcSet={m.srcSet} sizes="(min-width: 1024px) 30vw, 50vw" alt="" decoding="async"
                fetchPriority={i === 0 ? 'high' : 'low'} className={many ? `portal-img portal-img-${i}` : 'portal-img'} />
            ))}
          </span>
        </span>
        <span className="portal-shade" />
        <span className="portal-light" />
        <span className="portal-frame" />
      </span>

      <span className="portal-crown" aria-hidden="true">
        <span className="portal-n num">{c.n}</span>
        <span className="portal-eyebrow">{c.eyebrow}</span>
      </span>

      <span className="portal-body">
        <span className={`portal-chips ${many ? 'portal-chips-many' : ''}`} aria-hidden="true">
          {c.media.map((m, i) => <span key={m.chip} className={`portal-chip portal-chip-${i}`}>{m.chip}</span>)}
        </span>
        <span className="portal-title">{c.title}</span>
        <span className="portal-copy">{c.copy}</span>
        <span className="portal-cta">
          <span className="portal-cta-label">{c.cta}</span>
          <span className="portal-cta-icon" aria-hidden="true"><ArrowLeft size={17} strokeWidth={1.75} /></span>
        </span>
      </span>
    </Link>
  );
}

export default function Landing() {
  const nav = useNavigate();
  const { session } = useApp();
  const root = useRef(null);
  const logo = useRef(null);
  const curtain = useRef(null);
  const portals = useRef(null);

  // Opening sequence — short (≈2.6 s), never blocks interaction, brief on return visits.
  useLayoutEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem(INTRO_KEY) === '1'; } catch { /* storage unavailable */ }
    const remember = () => { try { localStorage.setItem(INTRO_KEY, '1'); } catch { /* ignore */ } };
    if (reducedMotion()) { remember(); return undefined; }

    let tl;
    const ctx = gsap.context(() => {
      tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: remember });
      tl.from('[data-canvas]', { opacity: 0, duration: 0.6, ease: 'none' }, 0)
        .add(logoTimeline(logo.current), 0.15)
        .from('[data-headline] [data-word]', { yPercent: 105, opacity: 0, duration: 0.85, ease: 'power4.out', stagger: 0.06 }, 1.1)
        .from('[data-rule]', { scaleX: 0, duration: 0.9, ease: 'power2.inOut' }, 1.35)
        .from('[data-sub]', { opacity: 0, y: 10, duration: 0.7 }, 1.5)
        .from('[data-portal]', { opacity: 0, y: 44, duration: 1.1, stagger: 0.14, ease: 'expo.out', clearProps: 'transform,opacity' }, 0.55)
        .from('.portal-img', { scale: 1.18, duration: 2.2, ease: 'power2.out', clearProps: 'transform' }, 0.55)
        .fromTo('[data-inf-base]', { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 1.6, ease: 'power2.inOut' }, 1.2)
        .from('[data-infinity] .inf-comet, [data-inf-node]', { opacity: 0, duration: 0.6 }, 2.3)
        .from('[data-meta], [data-credit]', { opacity: 0, duration: 0.6 }, 2.0);
      if (seen) tl.timeScale(2.6);
    }, root);
    const finish = () => tl?.progress(1);
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    events.forEach((t) => window.addEventListener(t, finish, { once: true, passive: true }));
    return () => {
      events.forEach((t) => window.removeEventListener(t, finish));
      ctx.revert();
    };
  }, []);

  const choose = (kind) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
    e.preventDefault();
    const to = `/login/${kind}`;
    if (reducedMotion()) { nav(to); return; }
    const c = curtain.current;
    c.style.setProperty('--cx', `${e.clientX || window.innerWidth / 2}px`);
    c.style.setProperty('--cy', `${e.clientY || window.innerHeight / 2}px`);
    c.classList.add('on');
    window.setTimeout(() => nav(to, { state: { fromRoles: true } }), 520);
  };

  return (
    <div ref={root} className="landing">
      <div className="landing-canvas" data-canvas aria-hidden="true">
        <span className="landing-grain" />
        <span className="landing-arcs" />
      </div>

      <main className="landing-grid" id="roles">
        <section className="landing-brand" aria-labelledby="landing-title">
          <LogoReveal ref={logo} className="landing-logo" />
          <div className="landing-copy">
            <h1 id="landing-title" className="landing-headline" data-headline>
              <span className="landing-line-1"><Words text="من أرض المدينة…" /></span>{' '}
              <span className="landing-line-2"><Words text="إلى أثرٍ مستدام" /></span>
            </h1>
            <span className="landing-rule" data-rule aria-hidden="true" />
            <p className="landing-sub" data-sub>نحو مستقبلٍ يعيد للأرض قيمتها.</p>
          </div>
          <p className="landing-meta" data-meta>
            <span>المدينة المنورة</span>
            <span className="landing-meta-dot" aria-hidden="true" />
            <Link to="/status">نسخة عرض تجريبية</Link>
            {session && (
              <>
                <span className="landing-meta-dot" aria-hidden="true" />
                <Link to={`/${session.role}`}>متابعة في {PORTALS[session.role].label}</Link>
              </>
            )}
          </p>
        </section>

        <nav ref={portals} className="landing-portals" aria-label="اختر البوابة">
          {PORTAL_CARDS.map((c) => <PortalCard key={c.kind} c={c} onChoose={choose} />)}
          <InfinityMotif portals={portals} />
        </nav>

        <p className="landing-credit" data-credit>
          صورة المزرعة: <a href={FARM_CREDIT.source} target="_blank" rel="noopener noreferrer">{FARM_CREDIT.author}</a>
          {' '}— <a href={FARM_CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer" className="ltr whitespace-nowrap">{FARM_CREDIT.license}</a>، بعد قصّ وتصحيح لوني.
          {' '}المظلات: تصاميم مدار الأثر P01 وP02.
        </p>
      </main>

      <div ref={curtain} className="curtain" aria-hidden="true" />
    </div>
  );
}
