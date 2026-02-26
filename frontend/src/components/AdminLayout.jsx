import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { FiGrid, FiPackage, FiShoppingCart, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import '../styles/admin.css';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    return (
        <div className="admin-layout">
            <aside className={`admin-sidebar ${sidebarOpen ? 'active' : ''}`}>
                <div className="admin-sidebar-header">
                    <div className="admin-logo">
                        <img src="/logo.png" alt="Lady Kingdom" className="admin-logo-img" />
                        <span className="logo-text">Lady Kingdom</span>
                    </div>
                    <button className="admin-sidebar-close" onClick={() => setSidebarOpen(false)}>
                        <FiX size={20} />
                    </button>
                </div>

                <nav className="admin-nav">
                    <NavLink to="/admin/dashboard" onClick={() => setSidebarOpen(false)}>
                        <FiGrid size={18} /> <span>Dashboard</span>
                    </NavLink>
                    <NavLink to="/admin/products" onClick={() => setSidebarOpen(false)}>
                        <FiPackage size={18} /> <span>Products</span>
                    </NavLink>
                    <NavLink to="/admin/orders" onClick={() => setSidebarOpen(false)}>
                        <FiShoppingCart size={18} /> <span>Orders</span>
                    </NavLink>
                </nav>

                <div className="admin-sidebar-footer">
                    <div className="admin-user-info">
                        <div className="admin-avatar">{user?.name?.charAt(0) || 'A'}</div>
                        <div>
                            <p className="admin-user-name">{user?.name}</p>
                            <p className="admin-user-role">Administrator</p>
                        </div>
                    </div>
                    <button className="admin-logout-btn" onClick={handleLogout}>
                        <FiLogOut size={16} /> Sign Out
                    </button>
                </div>
            </aside>

            <div className="admin-main">
                <header className="admin-topbar">
                    <button className="admin-menu-toggle" onClick={() => setSidebarOpen(true)}>
                        <FiMenu size={22} />
                    </button>
                    <h2 className="admin-page-title">Admin Panel</h2>
                    <a href="/" className="admin-view-site" target="_blank" rel="noopener noreferrer">
                        View Site →
                    </a>
                </header>
                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
