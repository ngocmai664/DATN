import './App.css';
import { Navigate, Outlet, BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';

import Header from './components/Header';
import Banner from './components/Banner';
import FeaturedVehicles from './components/FeaturedVehicles';
import HowItWorks from './components/HowItWorks';
import WhyChooseUs from './components/WhyChooseUs';
import Footer from './components/Footer';

import Login from './pages/Login';
import Register from './pages/Register';
import RegisterProvider from './pages/RegisterProvider';
import SearchVehicles from './pages/SearchVehicles';
import VehicleDetails from './pages/VehicleDetails';
import OrderDetails from './pages/OrderDetails';
import Profile from './pages/Profile';
import ProfileInfo from './pages/profile/ProfileInfo';
import ProfileHistory from './pages/profile/ProfileHistory';
import ProfileFavorites from './pages/profile/ProfileFavorites';
import ProfileKYC from './pages/profile/ProfileKYC';
import ProfileMessages from './pages/profile/ProfileMessages';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import Vehicles from './pages/admin/Vehicles';
import Orders from './pages/admin/Orders';
import Users from './pages/admin/Users';
import Stats from './pages/admin/Stats';
import ProviderManager from './pages/admin/ProviderManager';
import Withdrawals from './pages/admin/Withdrawals';
import KycRequests from './pages/admin/KycRequests';

// Provider Pages
import ProviderOverview from './pages/provider/ProviderOverview';
import ProviderCars from './pages/provider/ProviderCars';
import ProviderOrders from './pages/provider/ProviderOrders';
import ProviderWallet from './pages/provider/ProviderWallet';
import ProviderProfile from './pages/provider/ProviderProfile';
import ProviderChat from './pages/provider/ProviderChat';

// Extra Pages
import Contact from './pages/Contact';
import Chat from './pages/Chat';
import ContactManager from './pages/admin/ContactManager';
import AdminReviews from './pages/admin/AdminReviews';
import VoucherManager from './pages/admin/VoucherManager';
import AIChatWidget from './components/AIChatWidget';
// Info Pages
import About from './pages/info/About';
import Guide from './pages/info/Guide';
import Careers from './pages/info/Careers';
import Partnership from './pages/info/Partnership';
import Privacy from './pages/info/Privacy';
import Terms from './pages/info/Terms';
import Complaints from './pages/info/Complaints';
import { useStore } from './hooks/useStore';
import cookies from 'js-cookie';

/* ── Route Guards ── */
function RequireAuth() {
    const logged = cookies.get('logged');
    if (!logged) return <Navigate to="/login" replace />;
    return <Outlet />;
}

function RequireCustomer() {
    const { dataUser } = useStore();
    if (dataUser?._id) {
        if (dataUser.isAdmin) return <Navigate to="/admin" replace />;
        if (dataUser.isProvider) return <Navigate to="/provider" replace />;
    }
    return <Outlet />;
}

function RequireAdmin() {
    const { dataUser } = useStore();
    const logged = cookies.get('logged');
    if (!logged) return <Navigate to="/login" replace />;
    if (dataUser?._id) {
        if (!dataUser.isAdmin) {
            if (dataUser.isProvider) return <Navigate to="/provider" replace />;
            return <Navigate to="/" replace />;
        }
    }
    return <Outlet />;
}

function RequireProvider() {
    const { dataUser } = useStore();
    const logged = cookies.get('logged');
    if (!logged) return <Navigate to="/login" replace />;
    if (dataUser?._id) {
        if (!dataUser.isProvider) {
            // Admin không được truy cập trang của Provider nếu cần cách ly nghiêm ngặt
            if (dataUser.isAdmin) return <Navigate to="/admin" replace />;
            return <Navigate to="/" replace />;
        }
    }
    return <Outlet />;
}

const antdTheme = {
    token: {
        colorPrimary: '#16A34A',
        colorPrimaryHover: '#15803D',
        colorPrimaryActive: '#166534',
        colorLink: '#16A34A',
        borderRadius: 10,
        fontFamily: "'Inter', 'Noto Sans', 'Roboto', ui-sans-serif, system-ui, sans-serif",
    },
};

function MainLayout() {
    return (
        <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
            <Header isLoggedIn={false} />

            <main className="flex-1 w-full flex flex-col">
                <Banner />
                <FeaturedVehicles />
                <HowItWorks />
                <WhyChooseUs />
            </main>

            <Footer />
        </div>
    );
}

function App() {
    return (
        <ConfigProvider theme={antdTheme} locale={viVN}>
            <BrowserRouter>
                <Routes>
                    {/* Customer & Public Routes - Isolated from Admin/Provider */}
                    <Route element={<RequireCustomer />}>
                        <Route path="/" element={<MainLayout />} />
                        <Route path="/vehicles" element={<SearchVehicles />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route
                            path="/vehicle/:id"
                            element={
                                <>
                                    <Header isLoggedIn={false} />
                                    <VehicleDetails />
                                    <Footer />
                                </>
                            }
                        />

                        {/* Customer Protected Routes */}
                        <Route element={<RequireAuth />}>
                            <Route
                                path="/orders/:id"
                                element={
                                    <>
                                        <Header isLoggedIn={true} />
                                        <OrderDetails />
                                    </>
                                }
                            />
                            <Route path="profile" element={<Profile />}>
                                <Route index element={<Navigate to="info" replace />} />
                                <Route path="info" element={<ProfileInfo />} />
                                <Route path="history" element={<ProfileHistory />} />
                                <Route path="favorites" element={<ProfileFavorites />} />
                                <Route path="kyc" element={<ProfileKYC />} />
                                <Route path="messages" element={<ProfileMessages />} />
                            </Route>
                        </Route>
                    </Route>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/register-provider" element={<RegisterProvider />} />

                    {/* Admin Dashboard Routes — Admin only */}
                    <Route element={<RequireAdmin />}>
                        <Route path="/admin" element={<Stats />} />
                        <Route path="/admin/vehicles" element={<Vehicles />} />
                        <Route path="/admin/orders" element={<Orders />} />
                        <Route path="/admin/users" element={<Users />} />
                        <Route path="/admin/stats" element={<Stats />} />
                        <Route path="/admin/providers" element={<ProviderManager />} />
                        <Route path="/admin/withdrawals" element={<Withdrawals />} />
                        <Route path="/admin/kyc-requests" element={<KycRequests />} />
                        <Route path="/admin/contacts" element={<ContactManager />} />
                        <Route path="/admin/reviews" element={<AdminReviews />} />
                        <Route path="/admin/vouchers" element={<VoucherManager />} />
                    </Route>

                    {/* Provider Dashboard Routes — Provider or Admin */}
                    <Route element={<RequireProvider />}>
                        <Route path="/provider" element={<ProviderOverview />} />
                        <Route path="/provider/vehicles" element={<ProviderCars />} />
                        <Route path="/provider/orders" element={<ProviderOrders />} />
                        <Route path="/provider/wallet" element={<ProviderWallet />} />
                        <Route path="/provider/profile" element={<ProviderProfile />} />
                        <Route path="/provider/chat" element={<ProviderChat />} />
                    </Route>

                    {/* Chat — logged-in customers */}
                    <Route path="/chat" element={<Chat />} />

                    {/* Public Info Pages - accessible by anyone */}
                    <Route path="/about" element={<About />} />
                    <Route path="/guide" element={<Guide />} />
                    <Route path="/careers" element={<Careers />} />
                    <Route path="/partnership" element={<Partnership />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/terms" element={<Terms />} />
                    <Route path="/complaints" element={<Complaints />} />
                </Routes>
            </BrowserRouter>
            <AIChatWidget />
        </ConfigProvider>
    );
}

export default App;
