import { Link } from 'react-router';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <Compass className="mx-auto text-gold" size={44} />
      <h1 className="text-3xl font-extrabold text-olive-deep mt-3">الصفحة غير موجودة</h1>
      <p className="text-muted mt-2">ربما تغيّر الرابط. يمكنك العودة إلى الرئيسية أو تصفّح المنتجات.</p>
      <div className="flex justify-center gap-2 mt-5"><Link to="/" className="btn btn-primary">الرئيسية</Link><Link to="/products" className="btn btn-ghost">المنتجات</Link></div>
    </div>
  );
}
