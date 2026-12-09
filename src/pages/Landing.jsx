import { useLayoutEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import gsap from 'gsap';
import { ArrowLeft } from 'lucide-react';
import LogoReveal, { logoTimeline } from '../components/landing/LogoReveal';
import { ORBIT_PATH } from '../components/landing/logoPath';
import { useApp } from '../state/AppState';
import { PORTALS } from '../components/Layout';

export const INTRO_KEY = 'madar:intro-seen';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PORTAL_CARDS = [
  {
    kind: 'farmer',
    n: '٠١',
    eyebrow: 'للمزارعين وملاك المزارع',
    title: 'بوابة المزارعين',
    copy: 'مخلفات مزرعتك، بداية فرصة جديدة.',
    cta: 'الدخول إلى بوابة المزارعين',
    portrait: { srcSet: '/img/landing/portal-farmer-portrait-600.webp 600w, /img/landing/portal-farmer-portrait-900.webp 900w' },
    wide: { src: '/img/landing/portal-farmer-wide-1200.webp', srcSet: '/img/landing/portal-farmer-wide-720.webp 720w, /img/landing/portal-farmer-wide-1200.webp 1200w' },
  },
  {
    kind: 'company',
    n: '٠٢',
    eyebrow: 'للمصانع والشركات والجهات',
    title: 'بوابة الجهات والشركات',
    copy: 'اكتشف فرص التوريد وصناعة الأثر.',
    cta: 'الدخول إلى بوابة الجهات والشركات',
    portrait: { srcSet: '/img/landing/portal-company-portrait-600.webp 600w, /img/landing/portal-company-portrait-900.webp 900w' },
    wide: { src: '/img/landing/portal-company-wide-1200.webp', srcSet: '/img/landing/portal-company-wide-720.webp 720w, /img/landing/portal-company-wide-1200.webp 1200w' },
  },
];

/** Arabic text is split by words only, so letter joining is never broken. */
function Words({ text }) {
  return text.split(' ').map((w, i, arr) => (
    <span key={i} className="word-mask"><span data-word>{w}{i < arr.length - 1 ? ' ' : ''}</span></span>
  ));
}

/** The logo's own infinity curve, used as a quiet recurring hairline. */
function InfinityLine({ className = '', ...rest }) {
  return (
    <svg viewBox="0 150 900 400" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true" focusable="false" {...rest}>
      <path d={ORBIT_PATH} fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1 1" strokeDashoffset="0" data-orbit />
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
    el.style.setProperty('--px', `${((0.5 - x) * 14).toFixed(2)}px`);
    el.style.setProperty('--py', `${((0.5 - y) * 10).toFixed(2)}px`);
    el.style.setProperty('--lx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--ly', `${(y * 100).toFixed(1)}%`);
  };
  const leave = (e) => { const s = e.currentTarget.style; s.setProperty('--px', '0px'); s.setProperty('--py', '0px'); };

  return (
    <Link to={`/login/${c.kind}`} onClick={onChoose(c.kind)} onMouseMove={move} onMouseLeave={leave}
      className={`portal portal-${c.kind}`} data-portal data-testid={`role-${c.kind}`}>
      <span className="portal-media" aria-hidden="true">
        <picture>
          <source media="(min-width: 768px)" srcSet={c.portrait.srcSet} sizes="(min-width: 1024px) 32vw, 50vw" />
          <img src={c.wide.src} srcSet={c.wide.srcSet} sizes="100vw" alt="" decoding="async" fetchPriority="high" />
        </picture>
      </span>
      <span className="portal-shade" aria-hidden="true" />
      <span className="portal-light" aria-hidden="true" />
      <span className="portal-frame" aria-hidden="true" />

      <span className="portal-top" aria-hidden="true">
        <span className="portal-n num">{c.n}</span>
        <span className="portal-eyebrow">{c.eyebrow}</span>
      </span>

      <span className="portal-body">
        <span className="portal-title">{c.title}</span>
        <span className="portal-copy">{c.copy}</span>
        <span className="portal-cta">
          <span>{c.cta}</span>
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
        .fromTo('[data-motif] [data-orbit]', { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 2.6, ease: 'power2.inOut' }, 0.1)
        .add(logoTimeline(logo.current), 0.2)
        .from('[data-headline] [data-word]', { yPercent: 105, opacity: 0, duration: 0.85, ease: 'power4.out', stagger: 0.06 }, 1.25)
        .from('[data-rule]', { scaleX: 0, duration: 0.9, ease: 'power2.inOut' }, 1.5)
        .from('[data-sub]', { opacity: 0, y: 10, duration: 0.7 }, 1.65)
        .from('[data-portal]', { opacity: 0, y: 36, duration: 1.0, stagger: 0.12, clearProps: 'transform,opacity' }, 1.55)
        .from('[data-meta]', { opacity: 0, duration: 0.6 }, 2.1);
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
        <span className="landing-weave" />
        <InfinityLine className="landing-motif" data-motif="" />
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

        <nav className="landing-portals" aria-label="اختر البوابة">
          {PORTAL_CARDS.map((c) => <PortalCard key={c.kind} c={c} onChoose={choose} />)}
        </nav>
      </main>

      <div ref={curtain} className="curtain" aria-hidden="true" />
    </div>
  );
}
