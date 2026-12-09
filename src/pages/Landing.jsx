import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router';
import gsap from 'gsap';
import { ArrowLeft, MapPin, UserRound, Sprout, Factory, Leaf, Users, MapPinned, FlaskConical } from 'lucide-react';
import LogoReveal, { logoTimeline } from '../components/landing/LogoReveal';

export const INTRO_KEY = 'madar:intro-seen';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Licensed photograph (CC BY-SA 4.0) used on the farmer login page — credited there. */
export const FARM_CREDIT = {
  author: 'وكالة الأنباء السعودية (واس)',
  source: 'https://commons.wikimedia.org/wiki/File:%D9%85%D8%B2%D8%A7%D8%B1%D8%B9_%D8%A7%D9%84%D9%86%D8%AE%D9%8A%D9%84_%D8%A8%D9%85%D9%86%D8%B7%D9%82%D8%A9_%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D9%88%D8%B1%D8%A9_%D8%BA%D8%B1%D8%A8_%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9_(2026).jpg',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.ar',
};

// Three independent entry cards. DOM order = visual order in RTL: right → left.
export const ROLE_CARDS = [
  { kind: 'farmer', title: 'المزارع', sub: 'مورّد المخلفات', icons: [UserRound, Sprout] },
  { kind: 'company', title: 'الشركة المصنّعة', sub: 'الورش والتصنيع', icons: [Factory, Leaf] },
  { kind: 'client', title: 'العميل / الجهة السياحية', sub: 'طلب المنتجات', icons: [Users, MapPinned] },
];

/* ------------------------------------------------------------ decoration */
// A palm frond drawn as a curved midrib with tapered leaflets on both sides.
function frondPath(len, droop, n, leaf, seed) {
  let s = seed;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const P = (t) => [len * t, droop * t * t];
  const T = (t) => { const dx = len, dy = 2 * droop * t; const l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
  const [ex, ey] = P(1);
  let d = `M0 0 Q${len * 0.5} ${droop * 0.05} ${ex} ${ey} L${ex} ${ey + 1.2} Q${len * 0.5} ${droop * 0.05 + 1.4} 0 2.2Z`;
  for (let i = 1; i < n; i++) {
    const t = 0.08 + 0.9 * (i / n);
    const [x, y] = P(t);
    const [tx, ty] = T(t);
    const L = leaf * Math.sin(Math.PI * Math.min(1, t * 1.08)) * (0.75 + rnd() * 0.35) + 6;
    for (const side of [-1, 1]) {
      const a = side * (0.95 + rnd() * 0.25);
      const ca = Math.cos(a), sa = Math.sin(a);
      const dx = tx * ca - ty * sa, dy = tx * sa + ty * ca + 0.35;
      const nl = Math.hypot(dx, dy);
      const ux = dx / nl, uy = dy / nl;
      const w = 2.2 + L * 0.035;
      const px = -uy * w, py = ux * w;
      const bx = x + ux * L, by = y + uy * L + L * 0.18;
      const mx = x + ux * L * 0.5, my = y + uy * L * 0.5;
      d += `M${x.toFixed(1)} ${y.toFixed(1)} Q${(mx + px).toFixed(1)} ${(my + py).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)} Q${(mx - px).toFixed(1)} ${(my - py).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Z`;
    }
  }
  return d;
}

const FRONDS = [
  { r: 8, len: 360, droop: 120, n: 30, leaf: 74, o: 0.15 },
  { r: 34, len: 330, droop: 150, n: 27, leaf: 66, o: 0.12 },
  { r: -18, len: 300, droop: 70, n: 25, leaf: 62, o: 0.10 },
  { r: 60, len: 250, droop: 130, n: 22, leaf: 54, o: 0.09 },
];
const FROND_PATHS = FRONDS.map((f, i) => ({ ...f, d: frondPath(f.len, f.droop, f.n, f.leaf, 11 + i * 7) }));

function PalmCorner({ side }) {
  return (
    <svg className={`landing-palm landing-palm-${side}`} viewBox="0 0 460 420" aria-hidden="true" focusable="false">
      <g transform={side === 'r' ? 'translate(480 -30) scale(-1 1)' : 'translate(-20 -30)'}>
        {FROND_PATHS.map((f, i) => <path key={i} d={f.d} transform={`rotate(${f.r})`} fill="#5E6B3A" fillOpacity={f.o} />)}
      </g>
    </svg>
  );
}

function GoldCurves() {
  return (
    <svg className="landing-curves" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="lc-1" pathLength="1" d="M-20 150 C 260 60, 520 210, 820 140 S 1260 40, 1460 110" />
      <path className="lc-2" pathLength="1" d="M-20 185 C 300 110, 600 225, 900 170 S 1300 90, 1460 150" />
    </svg>
  );
}

/* ------------------------------------------------------------ page */
export default function Landing() {
  const root = useRef(null);
  const logo = useRef(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return undefined;
    let seen = false;
    try { seen = localStorage.getItem(INTRO_KEY) === '1'; } catch { /* storage unavailable */ }
    let tl;
    const finish = () => tl?.progress(1);
    const ctx = gsap.context(() => {
      tl = gsap.timeline({ onComplete: () => { try { localStorage.setItem(INTRO_KEY, '1'); } catch { /* ignore */ } } });
      if (logo.current) tl.add(logoTimeline(logo.current), 0);
      tl.from('[data-rise]', { opacity: 0, y: 18, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, 1.1);
      tl.from('.landing-palm', { opacity: 0, scale: 0.94, duration: 1.6, ease: 'power2.out' }, 0);
      tl.fromTo('.landing-curves path', { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.25 }, 0.4);
      if (seen) tl.timeScale(2.6);
    }, el);
    window.addEventListener('pointerdown', finish, { once: true });
    window.addEventListener('keydown', finish, { once: true });
    return () => {
      window.removeEventListener('pointerdown', finish);
      window.removeEventListener('keydown', finish);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} className="landing">
      <PalmCorner side="r" />
      <PalmCorner side="l" />
      <GoldCurves />

      <main className="landing-main" id="roles">
        <h1 className="sr-only">مدار الأثر | MADAR AL-ATHAR</h1>
        <LogoReveal ref={logo} className="landing-logo" alt="شعار مدار الأثر — MADAR AL-ATHAR" />

        <p className="landing-tagline" data-rise>من حصادٍ مضى، إلى أثرٍ يُرى.</p>

        <p className="landing-place" data-rise>
          <MapPin size={18} strokeWidth={1.6} className="landing-place-pin" aria-hidden="true" />
          <span className="landing-place-ar">المدينة المنورة</span>
          <span className="landing-place-sep" aria-hidden="true" />
          <span className="landing-place-en ltr">AL-MADINAH AL-MUNAWWARAH</span>
        </p>

        <section className="landing-roles" aria-labelledby="roles-title">
          <h2 id="roles-title" className="landing-prompt" data-rise>اختر نوع الحساب للدخول</h2>
          <p className="landing-prompt-sub" data-rise>بوابة الدخول للمنصة</p>
          <nav className="role-grid" aria-label="بوابات الدخول">
            {ROLE_CARDS.map(({ kind, title, sub, icons: [A, B] }) => (
              <Link key={kind} to={`/login/${kind}`} className={`role-card role-${kind}`} data-rise data-testid={`role-${kind}`}>
                <span className="role-icon" aria-hidden="true">
                  <A size={40} strokeWidth={1.15} />
                  <B size={24} strokeWidth={1.3} className="role-icon-b" />
                </span>
                <span className="role-text">
                  <span className="role-title">{title}</span>
                  <span className="role-sub">({sub})</span>
                </span>
                <span className="role-go" aria-hidden="true"><ArrowLeft size={15} strokeWidth={1.8} /></span>
              </Link>
            ))}
          </nav>
        </section>
      </main>

      <footer className="landing-foot">
        <span>منصة مدار الأثر © جميع الحقوق محفوظة</span>
        <Link to="/status" className="landing-foot-demo"><FlaskConical size={12} aria-hidden="true" />نسخة عرض تجريبية</Link>
      </footer>
    </div>
  );
}
