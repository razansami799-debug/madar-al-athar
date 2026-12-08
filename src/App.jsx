import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router';
import { Loader2 } from 'lucide-react';
import Layout from './components/Layout';
import Home from './pages/Home';

const Farmer = lazy(() => import('./pages/Farmer'));
const RegisterWaste = lazy(() => import('./pages/RegisterWaste'));
const MyWaste = lazy(() => import('./pages/MyWaste'));
const Recommendations = lazy(() => import('./pages/Recommendations'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const ARView = lazy(() => import('./pages/ARView'));
const Companies = lazy(() => import('./pages/Companies'));
const WasteMarket = lazy(() => import('./pages/WasteMarket'));
const Wallet = lazy(() => import('./pages/Wallet'));
const Certificate = lazy(() => import('./pages/Certificate'));
const Tourist = lazy(() => import('./pages/Tourist'));
const Story = lazy(() => import('./pages/Story'));
const FontSettings = lazy(() => import('./pages/FontSettings'));
const Status = lazy(() => import('./pages/Status'));
const NotFound = lazy(() => import('./pages/NotFound'));

function Fallback() {
  return <div className="min-h-[50vh] grid place-items-center"><Loader2 className="animate-spin text-olive" /></div>;
}

export default function App() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="farmer" element={<Farmer />} />
          <Route path="farmer/register" element={<RegisterWaste />} />
          <Route path="farmer/waste" element={<MyWaste />} />
          <Route path="farmer/recommendations/:recordId" element={<Recommendations />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="ar/:id" element={<ARView />} />
          <Route path="companies" element={<Companies />} />
          <Route path="waste" element={<WasteMarket />} />
          <Route path="wallet" element={<Wallet />} />
          <Route path="certificate" element={<Certificate />} />
          <Route path="tourist" element={<Tourist />} />
          <Route path="story/:id" element={<Story />} />
          <Route path="settings/fonts" element={<FontSettings />} />
          <Route path="status" element={<Status />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
