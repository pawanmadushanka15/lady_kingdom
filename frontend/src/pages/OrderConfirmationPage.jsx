import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCheckCircle, FiPackage, FiMail } from 'react-icons/fi';
import { getOrderById } from '../services/api';
import '../styles/checkout.css';

const OrderConfirmationPage = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const { data } = await getOrderById(id);
                setOrder(data);
            } catch (err) {
                console.error('Error fetching order:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [id]);

    if (loading) {
        return (
            <main className="confirmation-page">
                <div className="loading-container"><div className="loading-spinner"></div></div>
            </main>
        );
    }

    if (!order) {
        return (
            <main className="confirmation-page">
                <div className="not-found">
                    <h2>Order Not Found</h2>
                    <Link to="/" className="btn btn-primary">Go Home</Link>
                </div>
            </main>
        );
    }

    return (
        <main className="confirmation-page">
            <div className="confirmation-container">
                <div className="confirmation-header">
                    <FiCheckCircle size={64} className="confirmation-icon" />
                    <h1>Order Confirmed!</h1>
                    <p>Thank you for your order. We'll send you a confirmation email shortly.</p>
                </div>

                <div className="confirmation-details">
                    <div className="confirmation-card">
                        <h3><FiPackage size={18} /> Order Details</h3>
                        <div className="detail-row">
                            <span>Order ID</span>
                            <span className="order-id">#{order._id.slice(-8).toUpperCase()}</span>
                        </div>
                        <div className="detail-row">
                            <span>Status</span>
                            <span className={`status-badge status-${order.status}`}>{order.status}</span>
                        </div>
                        <div className="detail-row">
                            <span>Payment</span>
                            <span>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod === 'bank_transfer' ? 'Bank Transfer' : 'Card Payment'}</span>
                        </div>
                        <div className="detail-row">
                            <span>Date</span>
                            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>

                    <div className="confirmation-card">
                        <h3><FiMail size={18} /> Shipping To</h3>
                        <p>{order.customerName}</p>
                        <p>{order.shippingAddress.address}</p>
                        <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                        <p>{order.customerPhone}</p>
                    </div>
                </div>

                <div className="confirmation-card">
                    <h3>Items Ordered</h3>
                    {order.orderItems.map((item, i) => (
                        <div key={i} className="confirmation-item">
                            <div>
                                <span className="item-name">{item.name}</span>
                                <span className="item-meta">
                                    {item.size && `Size: ${item.size}`}{item.color && ` • Color: ${item.color}`} × {item.quantity}
                                </span>
                            </div>
                            <span>Rs. {(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                    ))}
                    <div className="confirmation-total">
                        <div className="summary-row">
                            <span>Shipping</span>
                            <span>{order.shippingPrice === 0 ? 'Free' : `Rs. ${order.shippingPrice}`}</span>
                        </div>
                        <div className="summary-row total">
                            <span>Total</span>
                            <span>Rs. {order.totalPrice.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                <div className="confirmation-actions">
                    <Link to="/products" className="btn btn-primary">Continue Shopping</Link>
                    <Link to="/" className="btn btn-outline">Back to Home</Link>
                </div>
            </div>
        </main>
    );
};

export default OrderConfirmationPage;
