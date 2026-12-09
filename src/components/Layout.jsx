import { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router';
import { Tractor, Building2, Recycle, Box, Wallet, ScanLine, Type, Menu, X, Home, ShieldCheck, LayoutGrid } from 'lucide-react';
import MadarLogo from './MadarLogo';
import Toasts from './Toasts';
import { useApp } from '../state/AppState';

export const NAV = [
  { to: '/farmer', label: 'بوابة المزارع', short: 'المزارع', icon: Tractor },
  { to: '/companies', label: 'بوابة المصنّعين والجهات السياحية', short: 'المصنّعون والجهات', icon: Building2 },
  { to: '/waste', label: 'المخلفات الزراعية', short: 'المخلفات', icon: Recycle },
  { to: '/products', label: 'المنتجات ثلاثية الأبعاد', short: 'المنتجات 3D', icon: Box },
  { to: '/wallet', label: 'محفظة المكافآت', short: 'المحفظة', icon: Wallet },
  { to: '/tourist', label: 'تجربة السائح والواقع المعزز', short: 'السائح وAR', icon: ScanLine },
  { to: '/settings/fonts', label: 'إعدادات الخط', short: 'الخط', icon: Type },
];

const MOBILE = [
  { to: '/', label: 'الرئيسية', icon: Home, end: true },
  { to: '/farmer', label: 'المزارع', icon: Tractor },
  { to: '/products', label: 'المنتجات', icon: Box },
  { to: '/wallet', label: 'المحفظة', icon: Wallet },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const { state, storageError } = useApp();
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }); }, [loc.pathname]);
  const immersive = loc.pathname.startsWith('/ar/');

  return (
    <div className="min-h-dvh flex flex-col">
      {!immersive && (
        <header className="sticky top-0 z-40 bg-sand/90 backdrop-blur border-b border-line">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 lg:h-[72px] flex items-center justify-between gap-4">
            <Link to="/" className="shrink-0" aria-label="الصفحة الرئيسية">
              <span className="hidden sm:inline"><MadarLogo variant="compact" height={44} /></span>
              <span className="sm:hidden"><MadarLogo variant="mobile" /></span>
            </Link>
            <nav className="hidden lg:flex items-center gap-1 text-[0.92rem]" aria-label="التنقل الرئيسي">
              {NAV.map(({ to, label, short, icon: Icon }) => (
                <NavLink key={to} to={to} title={label}
                  className={({ isActive }) => `flex items-center gap-1.5 px-2.5 py-2 rounded-xl font-bold whitespace-nowrap transition-colors ${isActive ? 'bg-olive text-white' : 'text-ink hover:bg-white'}`}>
                  <Icon size={16} />{short}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-2 lg:hidden">
              <Link to="/wallet" className="chip bg-white border border-line text-olive num">{state.wallet.balance.toLocaleString('ar-SA-u-nu-latn')} نقطة</Link>
              <button className="btn btn-ghost btn-sm" onClick={() => setOpen(true)} aria-label="فتح القائمة"><Menu size={20} /></button>
            </div>
          </div>
        </header>
      )}

      {storageError && (
        <div className="bg-gold text-white text-sm text-center py-2 px-4">تعذّر حفظ البيانات في متصفحك (المساحة ممتلئة أو التخزين معطّل). التغييرات الحالية لن تبقى بعد التحديث.</div>
      )}

      <main className={`flex-1 ${immersive ? '' : 'safe-bottom'}`}>
        <Outlet />
      </main>

      {!immersive && (
        <footer className="hidden lg:block bg-olive-deep text-white/85 mt-12">
          <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-4 gap-8 text-sm">
            <div className="col-span-1">
              <MadarLogo variant="compact" onDark height={40} />
              <p className="mt-4 text-white/70 leading-7">من المخلفات الزراعية إلى أثر سياحي مستدام<br /><span className="ltr">From Agricultural Waste to Sustainable Tourism Impact.</span></p>
            </div>
            <div>
              <div className="font-bold text-white mb-2">البوابات</div>
              <ul className="space-y-1.5">{NAV.slice(0, 3).map((n) => <li key={n.to}><Link className="hover:text-white" to={n.to}>{n.label}</Link></li>)}<li><Link className="hover:text-white" to="/tourist">بوابة السائح</Link></li></ul>
            </div>
            <div>
              <div className="font-bold text-white mb-2">المنصة</div>
              <ul className="space-y-1.5">
                <li><Link className="hover:text-white" to="/products">المنتجات والملفات الفنية</Link></li>
                <li><Link className="hover:text-white" to="/certificate">شهادة الاستدامة</Link></li>
                <li><Link className="hover:text-white" to="/status">حالة التنفيذ والقيود</Link></li>
                <li><Link className="hover:text-white" to="/settings/fonts">إعدادات الخط</Link></li>
              </ul>
            </div>
            <div className="text-white/70 leading-7">
              <div className="font-bold text-white mb-2">ملاحظة الشفافية</div>
              هذا نموذج أولي (MVP) للعرض. جميع المزارع والشركات والمواقع المذكورة بيانات تجريبية، والتحليل بالذكاء الاصطناعي يعمل كمحاكاة ما لم يُفعّل مفتاح الخادم.
            </div>
          </div>
          <div className="border-t border-white/10 text-center text-xs text-white/50 py-4">المدينة المنورة · مدار الأثر MVP · {new Date().getFullYear()}</div>
        </footer>
      )}

      {!immersive && (
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-line" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} aria-label="التنقل السفلي">
          <div className="grid grid-cols-5">
            {MOBILE.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-bold ${isActive ? 'text-olive' : 'text-muted'}`}>
                <Icon size={21} />{label}
              </NavLink>
            ))}
            <button onClick={() => setOpen(true)} className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-bold text-muted"><LayoutGrid size={21} />المزيد</button>
          </div>
        </nav>
      )}

      {open && (
        <div className="fixed inset-0 z-50 bg-ink/40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute bottom-0 inset-x-0 bg-sand-soft rounded-t-3xl p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <MadarLogo variant="mobile" />
              <button className="btn btn-ghost btn-sm" onClick={() => setOpen(false)} aria-label="إغلاق"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[...NAV, { to: '/certificate', label: 'شهادة الاستدامة', icon: ShieldCheck }, { to: '/status', label: 'حالة التنفيذ', icon: LayoutGrid }].map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={({ isActive }) => `card p-3 flex items-center gap-2 font-bold text-sm ${isActive ? 'border-olive text-olive' : ''}`}>
                  <Icon size={18} className="text-gold" />{label}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}
      <Toasts />
    </div>
  );
}
