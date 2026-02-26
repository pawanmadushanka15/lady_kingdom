import { useState, useEffect } from 'react';
import { FiDollarSign, FiShoppingCart, FiTrendingUp, FiClock } from 'react-icons/fi';
import { getDashboardStats } from '../../services/api';

const DashboardPage = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await getDashboardStats();
                setStats(data);
            } catch (err) {
                console.error('Error fetching stats:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return <div className="loading-container"><div className="loading-spinner"></div></div>;
    }

    if (!stats) {
        return <div className="admin-error">Failed to load dashboard data</div>;
    }

    const maxSale = Math.max(...stats.dailySales.map(d => d.sales), 1);

    return (
        <div className="dashboard-page">
            <h1 className="admin-page-heading">Dashboard Overview</h1>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card stat-today">
                    <div className="stat-icon"><FiDollarSign size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-label">Today's Income</span>
                        <span className="stat-value">Rs. {stats.todayIncome.toLocaleString()}</span>
                        <span className="stat-sub">{stats.todayOrderCount} orders today</span>
                    </div>
                </div>
                <div className="stat-card stat-month">
                    <div className="stat-icon"><FiTrendingUp size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-label">Monthly Income</span>
                        <span className="stat-value">Rs. {stats.monthlyIncome.toLocaleString()}</span>
                        <span className="stat-sub">{stats.monthOrderCount} orders this month</span>
                    </div>
                </div>
                <div className="stat-card stat-total">
                    <div className="stat-icon"><FiShoppingCart size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-label">Total Sales</span>
                        <span className="stat-value">Rs. {stats.totalSales.toLocaleString()}</span>
                        <span className="stat-sub">{stats.totalOrders} total orders</span>
                    </div>
                </div>
                <div className="stat-card stat-pending">
                    <div className="stat-icon"><FiClock size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-label">Pending Orders</span>
                        <span className="stat-value">{stats.pendingOrders}</span>
                        <span className="stat-sub">Awaiting processing</span>
                    </div>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* Sales Chart */}
                <div className="dashboard-card chart-card">
                    <h3>Sales - Last 7 Days</h3>
                    <div className="chart-container">
                        {stats.dailySales.map((day, i) => (
                            <div key={i} className="chart-bar-group">
                                <div className="chart-bar-wrapper">
                                    <div
                                        className="chart-bar"
                                        style={{ height: `${Math.max((day.sales / maxSale) * 100, 2)}%` }}
                                    >
                                        {day.sales > 0 && (
                                            <span className="chart-bar-value">Rs. {(day.sales / 1000).toFixed(1)}k</span>
                                        )}
                                    </div>
                                </div>
                                <span className="chart-label">
                                    {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                                </span>
                                <span className="chart-orders">{day.orders} orders</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Orders */}
                <div className="dashboard-card">
                    <h3>Recent Orders</h3>
                    <div className="recent-orders-list">
                        {stats.recentOrders.map(order => (
                            <div key={order._id} className="recent-order-item">
                                <div className="recent-order-info">
                                    <span className="recent-order-name">{order.customerName}</span>
                                    <span className="recent-order-id">#{order._id.slice(-6).toUpperCase()}</span>
                                </div>
                                <div className="recent-order-details">
                                    <span className={`status-badge status-${order.status}`}>{order.status}</span>
                                    <span className="recent-order-price">Rs. {order.totalPrice.toLocaleString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
