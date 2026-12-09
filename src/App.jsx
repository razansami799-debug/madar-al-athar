import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { Loader2 } from 'lucide-react';
import PortalLayout, { PublicLayout } from './components/Layout';
import Landing from './pages/Landing';
const Login = lazy(() => import('./pages/Login'));

const FarmerSetup = lazy(() => import('./pages/farmer/Setup'));
const FarmerDashboard = lazy(() => import('./pages/farmer/Dashboard'));
const RegisterWaste = lazy(() => import('./pages/farmer/Register'));
const MyWaste = lazy(() => import('./pages/farmer/MyWaste'));
const FarmerRequests = lazy(() => import('./pages/farmer/Requests'));
const Wallet = lazy(() => import('./pages/farmer/Wallet'));
const Certificate = lazy(() => import('./pages/farmer/Certificate'));
const FarmerProfile = lazy(() => import('./pages/farmer/Profile'));

const CompanySetup = lazy(() => import('./pages/company/Profile').then((m) => ({ default: m.CompanySetup })));
const CompanyProfile = lazy(() => import('./pages/company/Profile'));
const CompanyDashboard = lazy(() => import('./pages/company/Dashboard'));
const Market = lazy(() => import('./pages/company/Market'));
const CompanyRequests = lazy(() => import('./pages/company/Requests'));
const Products = lazy(() => import('./pages/company/Products'));
const ProductDetail = lazy(() => import('./pages/company/ProductDetail'));
const Projects = lazy(() => import('./pages/company/Projects'));
const CompanyInbox = lazy(() => import('./pages/company/Inbox'));
const Farms = lazy(() => import('./pages/farmer/Farms'));

const ClientSetup = lazy(() => import('./pages/client/Profile').then((m) => ({ default: m.ClientSetup })));
const ClientProfile = lazy(() => import('./pages/client/Profile'));
const ClientDashboard = lazy(() => import('./pages/client/Dashboard'));
const Catalog = lazy(() => import('./pages/client/Catalog'));
const ProductView = lazy(() => import('./pages/client/ProductView'));
const ClientOrders = lazy(() => import('./pages/client/Orders'));
const ClientMessages = lazy(() => import('./pages/client/Messages'));

const ARView = lazy(() => import('./pages/ARView'));
const Story = lazy(() => import('./pages/Story'));
const Status = lazy(() => import('./pages/Status'));
const NotFound = lazy(() => import('./pages/NotFound'));

function Fallback() {
  return <div className="min-h-[50vh] grid place-items-center"><Loader2 className="animate-spin text-olive" /></div>;
}

export default function App() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route index element={<Landing />} />
        <Route path="login/:role" element={<Login />} />
        <Route path="login" element={<Navigate to="/" replace />} />

        <Route path="farmer" element={<PortalLayout role="farmer" />}>
          <Route index element={<FarmerDashboard />} />
          <Route path="setup" element={<FarmerSetup />} />
          <Route path="register" element={<RegisterWaste />} />
          <Route path="waste" element={<MyWaste />} />
          <Route path="requests" element={<FarmerRequests />} />
          <Route path="wallet" element={<Wallet />} />
          <Route path="certificate" element={<Certificate />} />
          <Route path="farms" element={<Farms />} />
          <Route path="profile" element={<FarmerProfile />} />
          <Route path="*" element={<Navigate to="/farmer" replace />} />
        </Route>

        <Route path="company" element={<PortalLayout role="company" />}>
          <Route index element={<CompanyDashboard />} />
          <Route path="setup" element={<CompanySetup />} />
          <Route path="market" element={<Market />} />
          <Route path="requests" element={<CompanyRequests />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="projects" element={<Projects />} />
          <Route path="inbox" element={<CompanyInbox />} />
          <Route path="profile" element={<CompanyProfile />} />
          <Route path="*" element={<Navigate to="/company" replace />} />
        </Route>

        <Route path="client" element={<PortalLayout role="client" />}>
          <Route index element={<ClientDashboard />} />
          <Route path="setup" element={<ClientSetup />} />
          <Route path="catalog" element={<Catalog />} />
          <Route path="catalog/:id" element={<ProductView />} />
          <Route path="orders" element={<ClientOrders />} />
          <Route path="messages" element={<ClientMessages />} />
          <Route path="profile" element={<ClientProfile />} />
          <Route path="*" element={<Navigate to="/client" replace />} />
        </Route>

        <Route element={<PublicLayout />}>
          <Route path="ar/:id" element={<ARView />} />
          <Route path="story/:id" element={<Story />} />
          <Route path="status" element={<Status />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
