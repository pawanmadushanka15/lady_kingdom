import { useState, useEffect } from 'react';
import { FiChevronDown, FiEye } from 'react-icons/fi';
import { getAllOrders, updateOrderStatus } from '../../services/api';
import toast from 'react-hot-toast';

const AdminOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [expandedOrder, setExpandedOrder] = useState(null);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const params = { page, limit: 15 };
            if (statusFilter) params.status = statusFilter;
            const { data } = await getAllOrders(params);
            setOrders(data.orders);
            setTotalPages(data.pages);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchOrders(); }, [page, statusFilter]);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await updateOrderStatus(orderId, { status: newStatus });
            toast.success('Status updated');
            fetchOrders();
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const statusColors = {
        pending: '#f59e0b',
        processing: '#3b82f6',
        shipped: '#8b5cf6',
        delivered: '#10b981',
        cancelled: '#ef4444',
    };

    return (
        <div className="admin-orders-page">
            <div className="admin-page-header">
                <h1 className="admin-page-heading">Orders</h1>
                <div className="admin-filters">
                    <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="loading-container"><div className="loading-spinner"></div></div>
            ) : orders.length === 0 ? (
                <div className="no-products"><h3>No orders found</h3></div>
            ) : (
                <>
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Payment</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(order => (
                                    <>
                                        <tr key={order._id}>
                                            <td className="order-id-cell">#{order._id.slice(-6).toUpperCase()}</td>
                                            <td>
                                                <div className="customer-info">
                                                    <span className="customer-name">{order.customerName}</span>
                                                    <span className="customer-email">{order.customerEmail}</span>
                                                </div>
                                            </td>
                                            <td>{order.orderItems.length} items</td>
                                            <td className="order-total">Rs. {order.totalPrice.toLocaleString()}</td>
                                            <td>
                                                <select
                                                    className="status-select"
                                                    value={order.status}
                                                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                                    style={{ borderColor: statusColors[order.status], color: statusColors[order.status] }}
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="processing">Processing</option>
                                                    <option value="shipped">Shipped</option>
                                                    <option value="delivered">Delivered</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>
                                            </td>
                                            <td>
                                                <span className={`payment-badge ${order.isPaid ? 'paid' : 'unpaid'}`}>
                                                    {order.isPaid ? 'Paid' : 'Unpaid'}
                                                </span>
                                            </td>
                                            <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <button
                                                    className="action-btn view"
                                                    onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                                                >
                                                    <FiEye size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                        {expandedOrder === order._id && (
                                            <tr key={`${order._id}-detail`} className="order-detail-row">
                                                <td colSpan={8}>
                                                    <div className="order-detail-expanded">
                                                        <div className="order-detail-section">
                                                            <h4>Shipping Address</h4>
                                                            <p>{order.shippingAddress.address}</p>
                                                            <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                                                            <p>Phone: {order.customerPhone}</p>
                                                        </div>
                                                        <div className="order-detail-section">
                                                            <h4>Order Items</h4>
                                                            {order.orderItems.map((item, i) => (
                                                                <div key={i} className="order-detail-item">
                                                                    <span>{item.name}</span>
                                                                    <span>
                                                                        {item.size && `${item.size} `}
                                                                        {item.color && `• ${item.color} `}
                                                                        × {item.quantity}
                                                                    </span>
                                                                    <span>Rs. {(item.price * item.quantity).toLocaleString()}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div className="pagination">
                            {[...Array(totalPages)].map((_, i) => (
                                <button key={i + 1} className={`pagination-btn ${page === i + 1 ? 'active' : ''}`}
                                    onClick={() => setPage(i + 1)}>{i + 1}</button>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminOrdersPage;
