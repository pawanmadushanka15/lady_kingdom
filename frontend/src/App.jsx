import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminProductFormPage from './pages/admin/AdminProductFormPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminLayout from './components/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import CustomerProtectedRoute from './components/CustomerProtectedRoute';

function App() {
    return (
        <>
            <Toaster position="top-right" toastOptions={{
                style: { background: '#1a1a2e', color: '#fff', border: '1px solid rgba(212,165,116,0.3)' },
                success: { iconTheme: { primary: '#d4a574', secondary: '#1a1a2e' } },
            }} />
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<><Navbar /><HomePage /><Footer /></>} />
                <Route path="/products" element={<><Navbar /><ProductsPage /><Footer /></>} />
                <Route path="/products/:slug" element={<><Navbar /><ProductDetailPage /><Footer /></>} />
                <Route path="/cart" element={<><Navbar /><CartPage /><Footer /></>} />
                <Route path="/checkout" element={<><Navbar /><CheckoutPage /><Footer /></>} />
                <Route path="/order-confirmation/:id" element={<><Navbar /><OrderConfirmationPage /><Footer /></>} />

                {/* Auth Routes */}
                <Route path="/login" element={<><Navbar /><LoginPage /><Footer /></>} />
                <Route path="/register" element={<><Navbar /><RegisterPage /><Footer /></>} />
                <Route path="/forgot-password" element={<><Navbar /><ForgotPasswordPage /><Footer /></>} />
                <Route path="/reset-password/:token" element={<><Navbar /><ResetPasswordPage /><Footer /></>} />

                {/* Customer Protected Routes */}
                <Route path="/account" element={
                    <CustomerProtectedRoute>
                        <><Navbar /><ProfilePage /><Footer /></>
                    </CustomerProtectedRoute>
                } />

                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                    <Route index element={<DashboardPage />} />
                    <Route path="dashboard" element={<DashboardPage />} />
                    <Route path="products" element={<AdminProductsPage />} />
                    <Route path="products/new" element={<AdminProductFormPage />} />
                    <Route path="products/edit/:id" element={<AdminProductFormPage />} />
                    <Route path="orders" element={<AdminOrdersPage />} />
                </Route>
            </Routes>
        </>
    );
}

export default App;
