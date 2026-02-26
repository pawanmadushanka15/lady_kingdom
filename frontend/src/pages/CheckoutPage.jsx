import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLock, FiUser } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/checkout.css';

const CheckoutPage = () => {
    const { cartItems, subtotal, shipping, total, clearCart } = useCart();
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        address: '',
        city: '',
        postalCode: '',
        district: '',
        paymentMethod: 'cod',
        notes: '',
    });

    // Pre-fill from user profile
    useEffect(() => {
        if (user) {
            setForm(prev => ({
                ...prev,
                customerName: prev.customerName || user.name || '',
                customerEmail: prev.customerEmail || user.email || '',
                customerPhone: prev.customerPhone || user.phone || '',
                address: prev.address || user.address?.address || '',
                city: prev.city || user.address?.city || '',
                postalCode: prev.postalCode || user.address?.postalCode || '',
                district: prev.district || user.address?.district || '',
            }));
        }
    }, [user]);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (cartItems.length === 0) {
            toast.error('Your cart is empty');
            return;
        }

        setLoading(true);
        try {
            const orderData = {
                customerName: form.customerName,
                customerEmail: form.customerEmail,
                customerPhone: form.customerPhone,
                shippingAddress: {
                    address: form.address,
                    city: form.city,
                    postalCode: form.postalCode,
                    district: form.district,
                },
                orderItems: cartItems.map(item => ({
                    product: item._id,
                    name: item.name,
                    image: item.image,
                    quantity: item.quantity,
                    price: item.price,
                    size: item.size,
                    color: item.color,
                })),
                paymentMethod: form.paymentMethod,
                notes: form.notes,
            };

            const { data } = await createOrder(orderData);
            clearCart();
            toast.success('Order placed successfully!');
            navigate(`/order-confirmation/${data._id}`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        navigate('/cart');
        return null;
    }

    return (
        <main className="checkout-page">
            <div className="checkout-container">
                <h1 className="checkout-title"><FiLock size={20} /> Secure Checkout</h1>

                <form className="checkout-layout" onSubmit={handleSubmit}>
                    <div className="checkout-form">
                        {!isAuthenticated && (
                            <div className="checkout-login-banner">
                                <FiUser size={16} />
                                <span>Have an account? <Link to="/login?redirect=/checkout">Login</Link> for faster checkout</span>
                            </div>
                        )}
                        <div className="form-section">
                            <h3>Contact Information</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="customerName">Full Name *</label>
                                    <input id="customerName" name="customerName" value={form.customerName}
                                        onChange={handleChange} required placeholder="Enter your full name" />
                                </div>
                            </div>
                            <div className="form-row two-col">
                                <div className="form-group">
                                    <label htmlFor="customerEmail">Email *</label>
                                    <input id="customerEmail" name="customerEmail" type="email" value={form.customerEmail}
                                        onChange={handleChange} required placeholder="your@email.com" />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="customerPhone">Phone *</label>
                                    <input id="customerPhone" name="customerPhone" value={form.customerPhone}
                                        onChange={handleChange} required placeholder="07X XXX XXXX" />
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Shipping Address</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="address">Address *</label>
                                    <input id="address" name="address" value={form.address}
                                        onChange={handleChange} required placeholder="Street address" />
                                </div>
                            </div>
                            <div className="form-row two-col">
                                <div className="form-group">
                                    <label htmlFor="city">City *</label>
                                    <input id="city" name="city" value={form.city}
                                        onChange={handleChange} required placeholder="City" />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="postalCode">Postal Code *</label>
                                    <input id="postalCode" name="postalCode" value={form.postalCode}
                                        onChange={handleChange} required placeholder="Postal code" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="district">District</label>
                                    <input id="district" name="district" value={form.district}
                                        onChange={handleChange} placeholder="District" />
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Payment Method</h3>
                            <div className="payment-options">
                                {[
                                    { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive your order' },
                                    { value: 'bank_transfer', label: 'Bank Transfer', desc: 'Transfer to our bank account' },
                                    { value: 'card', label: 'Card Payment', desc: 'Credit or debit card' },
                                ].map(opt => (
                                    <label key={opt.value} className={`payment-option ${form.paymentMethod === opt.value ? 'active' : ''}`}>
                                        <input type="radio" name="paymentMethod" value={opt.value}
                                            checked={form.paymentMethod === opt.value} onChange={handleChange} />
                                        <div>
                                            <span className="payment-label">{opt.label}</span>
                                            <span className="payment-desc">{opt.desc}</span>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Order Notes (Optional)</h3>
                            <textarea name="notes" value={form.notes} onChange={handleChange}
                                placeholder="Any special instructions for your order..." rows={3} />
                        </div>
                    </div>

                    <div className="checkout-summary">
                        <h3>Order Summary</h3>
                        <div className="checkout-items">
                            {cartItems.map(item => (
                                <div key={`${item._id}-${item.size}-${item.color}`} className="checkout-item">
                                    <div className="checkout-item-info">
                                        <span className="checkout-item-name">{item.name}</span>
                                        <span className="checkout-item-meta">
                                            {item.size && `${item.size}`}{item.color && ` • ${item.color}`} × {item.quantity}
                                        </span>
                                    </div>
                                    <span className="checkout-item-price">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                        <div className="summary-row"><span>Subtotal</span><span>Rs. {subtotal.toLocaleString()}</span></div>
                        <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `Rs. ${shipping}`}</span></div>
                        <div className="summary-row total"><span>Total</span><span>Rs. {total.toLocaleString()}</span></div>

                        <button type="submit" className="btn btn-primary place-order-btn" disabled={loading}>
                            {loading ? 'Placing Order...' : `Place Order — Rs. ${total.toLocaleString()}`}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
};

export default CheckoutPage;
