import { useEffect, useRef } from 'react';
import { NavLink, Link, Outlet, Navigate, useLocation, useNavigate } from 'react-router';
import { Home, Camera, Recycle, Handshake, Wallet, Sprout, Box, Factory, LogOut, FlaskConical, MessagesSquare, LayoutGrid, ClipboardList, Hotel } from 'lucide-react';
import MadarLogo from './MadarLogo';
import Toasts from './Toasts';
import { useApp } from '../state/AppState';

export const PORTALS = {
  farmer: {
    label: 'بوابة المزارع', short: 'المزارع',
    nav: [
      { to: '/farmer', label: 'الرئيسية', short: 'الرئيسية', icon: Home, end: true },
      { to: '/farmer/register', label: 'تسجيل المخلفات', short: 'تسجيل', icon: Camera },
      { to: '/farmer/waste', label: 'مخلفاتي', short: 'مخلفاتي', icon: Recycle },
      { to: '/farmer/requests', label: 'طلبات التوريد', short: 'الطلبات', icon: Handshake, badge: 'farmer' },
      { to: '/farmer/wallet', label: 'المحفظة والمكافآت', short: 'المحفظة', icon: Wallet },
      { to: '/farmer/farms', label: 'مزارعي', short: 'مزارعي', icon: Sprout },
    ],
  },
  company: {
    label: 'بوابة الشركة المصنّعة', short: 'المصنع',
    nav: [
      { to: '/company', label: 'لوحة المصنع', short: 'الرئيسية', icon: Home, end: true },
      { to: '/company/market', label: 'سوق المواد الخام', short: 'المواد', icon: Recycle },
      { to: '/company/requests', label: 'طلبات التوريد', short: 'التوريد', icon: Handshake, badge: 'company' },
      { to: '/company/products', label: 'مكتبة 3D وCAD', short: 'مكتبة 3D', icon: Box },
      { to: '/company/projects', label: 'طلبات العملاء', short: 'الطلبات', icon: Factory, badge: 'orders' },
      { to: '/company/inbox', label: 'رسائل العملاء', short: 'الرسائل', icon: MessagesSquare, badge: 'inbox' },
    ],
  },
  client: {
    label: 'بوابة العميل / الجهة السياحية', short: 'العميل',
    nav: [
      { to: '/client', label: 'الرئيسية', short: 'الرئيسية', icon: Home, end: true },
      { to: '/client/catalog', label: 'كتالوج المنتجات', short: 'الكتالوج', icon: LayoutGrid },
      { to: '/client/orders', label: 'طلباتي وتتبعها', short: 'طلباتي', icon: ClipboardList },
      { to: '/client/messages', label: 'المحادثات مع المصنع', short: 'المحادثات', icon: MessagesSquare, badge: 'client' },
      { to: '/client/profile', label: 'ملف المنشأة', short: 'المنشأة', icon: Hotel },
    ],
  },
};

const PROFILE_OF = { farmer: 'farmerProfile', company: 'companyProfile', client: 'clientProfile' };
const NAME_OF = { farmer: (p) => p?.name, company: (p) => p?.orgName, client: (p) => p?.orgName };
const PROFILE_LINK = { farmer: '/farmer/profile', company: '/company/profile', client: '/client/profile' };

export function DemoFooter() {
  return (
    <footer className="border-t border-line bg-white/60 text-xs text-muted">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5"><FlaskConical size={13} className="text-gold" />نسخة عرض تجريبية: تسجيل الدخول محاكاة، والبيانات والمحادثات محفوظة في هذا المتصفح فقط ولا تُزامن بين الأجهزة أو المستخدمين.</span>
        <Link to="/status" className="underline hover:text-olive">حدود النسخة التجريبية</Link>
      </div>
    </footer>
  );
}

export default function PortalLayout({ role }) {
  const loc = useLocation();
  const nav = useNavigate();
  const { session, derived, actions, storageError } = useApp();
  const leaving = useRef(false);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [loc.pathname]);

  // While logging out, let the navigation to the role selection win over the guard.
  if (session?.role !== role) return leaving.current ? null : <Navigate to={`/login/${role}`} replace />;
  const profile = derived[PROFILE_OF[role]];
  const onSetup = loc.pathname === `/${role}/setup`;
  if (!profile && !onSetup) return <Navigate to={`/${role}/setup`} replace />;

  const P = PORTALS[role];
  const badges = {
    farmer: derived.farmerRequests.filter((r) => r.status === 'pending').length,
    company: derived.companyRequests.filter((r) => ['revision', 'delivered'].includes(r.status)).length,
    orders: derived.orders.filter((o) => o.clientId && o.status === 'submitted').length,
    inbox: derived.unreadManufacturer,
    client: derived.unreadClient,
  };
  const who = NAME_OF[role](profile);
  const logout = () => { leaving.current = true; nav('/', { replace: true }); actions.logout(); };
  const showNav = Boolean(profile) && !onSetup;

  return (
    <div className="min-h-dvh flex flex-col overflow-x-clip">
      <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur border-b border-line portal-header">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center gap-3">
          <Link to={`/${role}`} className="shrink-0" aria-label="الرئيسية">
            <span className="hidden sm:inline"><MadarLogo variant="compact" height={40} /></span>
            <span className="sm:hidden"><MadarLogo variant="mobile" /></span>
          </Link>
          <span className={`chip bg-olive/8 text-olive border border-olive/15 whitespace-nowrap ${showNav ? 'lg:hidden xl:inline-flex' : ''}`} data-testid="portal-label"><span className="sm:hidden">{P.short}</span><span className="hidden sm:inline">{P.label}</span></span>
          {showNav && (
            <nav className="hidden lg:flex items-center gap-0.5 text-[0.9rem] ms-2" aria-label="التنقل الرئيسي">
              {P.nav.map(({ to, label, short, icon: Icon, end, badge }) => (
                <NavLink key={to} to={to} end={end} title={label} aria-label={label}
                  className={({ isActive }) => `relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl font-bold whitespace-nowrap transition-colors ${isActive ? 'bg-olive-deep text-ivory shadow-[inset_0_-2px_0_var(--color-gold)]' : 'text-ink hover:bg-sand'}`}>
                  <Icon size={16} />{short}
                  {badge && badges[badge] > 0 && <span className="min-w-5 h-5 px-1 rounded-full bg-gold text-white text-[11px] grid place-items-center num">{badges[badge]}</span>}
                </NavLink>
              ))}
            </nav>
          )}
          <div className="ms-auto flex items-center gap-2">
            {who && showNav && <Link to={PROFILE_LINK[role]} className="hidden md:block lg:hidden 2xl:block text-sm font-bold text-olive-deep truncate max-w-[200px] hover:underline" data-testid="profile-link">{who}</Link>}
            <button className="btn btn-ghost btn-sm" onClick={logout} aria-label="العودة للرئيسية / تسجيل الخروج" data-testid="logout"><LogOut size={16} /><span className="hidden sm:inline lg:hidden 2xl:inline">العودة للرئيسية / تسجيل الخروج</span><span className="sm:hidden lg:inline 2xl:hidden">خروج</span></button>
          </div>
        </div>
      </header>

      {storageError && <div className="bg-gold text-white text-sm text-center py-2 px-4">تعذّر حفظ البيانات في متصفحك (المساحة ممتلئة أو التخزين معطّل). التغييرات الحالية لن تبقى بعد التحديث.</div>}

      <main className={`flex-1 ${showNav ? 'safe-bottom' : ''}`}><Outlet /></main>
      <div className={showNav ? 'hidden lg:block' : ''}><DemoFooter /></div>

      {showNav && (
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-line" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} aria-label="التنقل السفلي">
          <div className="grid" style={{ gridTemplateColumns: `repeat(${P.nav.length}, minmax(0, 1fr))` }}>
            {P.nav.map(({ to, label, short, icon: Icon, end, badge }) => (
              <NavLink key={to} to={to} end={end} aria-label={label} className={({ isActive }) => `relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-bold ${isActive ? 'text-olive' : 'text-muted'}`}>
                <Icon size={20} />{short}
                {badge && badges[badge] > 0 && <span className="absolute top-1.5 left-1/2 -translate-x-[-10px] min-w-4 h-4 px-1 rounded-full bg-gold text-white text-[10px] grid place-items-center num">{badges[badge]}</span>}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
      <Toasts />
    </div>
  );
}

// Public pages that must open without login (QR stories, AR links, status).
export function PublicLayout() {
  const loc = useLocation();
  const immersive = loc.pathname.startsWith('/ar/');
  return (
    <div className="min-h-dvh flex flex-col">
      {!immersive && (
        <header className="bg-white/95 border-b border-line">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between">
            <Link to="/" aria-label="مدار الأثر"><MadarLogo variant="compact" height={40} /></Link>
            <Link to="/" className="btn btn-ghost btn-sm">الصفحة الرئيسية</Link>
          </div>
        </header>
      )}
      <main className="flex-1"><Outlet /></main>
      {!immersive && <DemoFooter />}
      <Toasts />
    </div>
  );
}
