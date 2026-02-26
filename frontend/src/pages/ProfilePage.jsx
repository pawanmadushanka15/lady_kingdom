import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FiUser, FiMapPin, FiPhone, FiMail, FiPackage,
    FiHeart, FiEdit3, FiSave, FiX, FiChevronRight, FiLock, FiTrash2
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getMyOrders, removeFromWishlistApi, getProfile } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/profile.css';

const STATUS_COLORS = {
    pending: '#f59e0b',
    processing: '#3b82f6',
    shipped: '#8b5cf6',
    delivered: '#22c55e',
    cancelled: '#ef4444',
};

const ProfilePage = () => {
    const { user, updateProfile } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [editing, setEditing] = useState(false);
    const [orders, setOrders] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    const [loadingWishlist, setLoadingWishlist] = useState(false);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        name: '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        district: '',
        currentPassword: '',
        newPassword: '',
    });

    // Init form from user
    useEffect(() => {
        if (user) {
            setForm(prev => ({
                ...prev,
                name: user.name || '',
                phone: user.phone || '',
                address: user.address?.address || '',
                city: user.address?.city || '',
                postalCode: user.address?.postalCode || '',
                district: user.address?.district || '',
            }));
        }
    }, [user]);

    // Fetch orders when orders tab is active
    useEffect(() => {
        if (activeTab === 'orders') {
            setLoadingOrders(true);
            getMyOrders()
                .then(({ data }) => setOrders(data))
                .catch(() => toast.error('Failed to load orders'))
                .finally(() => setLoadingOrders(false));
        }
    }, [activeTab]);

    // Fetch wishlist when wishlist tab is active
    useEffect(() => {
        if (activeTab === 'wishlist') {
            setLoadingWishlist(true);
            getProfile()
                .then(({ data }) => setWishlist(data.wishlist || []))
                .catch(() => toast.error('Failed to load wishlist'))
                .finally(() => setLoadingWishlist(false));
        }
    }, [activeTab]);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const payload = {
                name: form.name,
                phone: form.phone,
                address: {
                    address: form.address,
                    city: form.city,
                    postalCode: form.postalCode,
                    district: form.district,
                },
            };
            if (form.newPassword) {
                payload.currentPassword = form.currentPassword;
                payload.newPassword = form.newPassword;
            }
            await updateProfile(payload);
            toast.success('Profile updated successfully!');
            setEditing(false);
            setForm(prev => ({ ...prev, currentPassword: '', newPassword: '' }));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleRemoveWishlist = async (productId) => {
        try {
            const { data } = await removeFromWishlistApi(productId);
            setWishlist(data);
            toast.success('Removed from wishlist');
        } catch {
            toast.error('Failed to remove item');
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: <FiUser size={16} /> },
        { id: 'orders', label: 'Orders', icon: <FiPackage size={16} /> },
        { id: 'wishlist', label: 'Wishlist', icon: <FiHeart size={16} /> },
    ];

    return (
        <main className="profile-page">
            <div className="profile-container">
                {/* Sidebar */}
                <aside className="profile-sidebar">
                    <div className="profile-avatar">
                        <div className="avatar-circle">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <h3>{user?.name}</h3>
                        <p>{user?.email}</p>
                    </div>
                    <nav className="profile-tabs">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                className={`profile-tab ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                {tab.icon}
                                <span>{tab.label}</span>
                                <FiChevronRight size={14} className="tab-chevron" />
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Content */}
                <div className="profile-content">
                    {/* ── Profile Tab ── */}
                    {activeTab === 'profile' && (
                        <div className="profile-section">
                            <div className="section-header">
                                <h2><FiUser /> Personal Information</h2>
                                {!editing ? (
                                    <button className="edit-btn" onClick={() => setEditing(true)}>
                                        <FiEdit3 /> Edit
                                    </button>
                                ) : (
                                    <div className="edit-actions">
                                        <button className="cancel-btn" onClick={() => setEditing(false)}><FiX /> Cancel</button>
                                        <button className="save-btn" onClick={handleSave} disabled={saving}>
                                            {saving ? 'Saving...' : <><FiSave /> Save</>}
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="profile-fields">
                                <div className="field-group">
                                    <label><FiUser size={14} /> Name</label>
                                    {editing ? (
                                        <input name="name" value={form.name} onChange={handleChange} />
                                    ) : (
                                        <p>{user?.name || '—'}</p>
                                    )}
                                </div>
                                <div className="field-group">
                                    <label><FiMail size={14} /> Email</label>
                                    <p>{user?.email}</p>
                                </div>
                                <div className="field-group">
                                    <label><FiPhone size={14} /> Phone</label>
                                    {editing ? (
                                        <input name="phone" value={form.phone} onChange={handleChange} placeholder="07X XXX XXXX" />
                                    ) : (
                                        <p>{user?.phone || '—'}</p>
                                    )}
                                </div>
                            </div>

                            <div className="section-header" style={{ marginTop: '2rem' }}>
                                <h2><FiMapPin /> Address</h2>
                            </div>
                            <div className="profile-fields">
                                <div className="field-group full-width">
                                    <label>Street Address</label>
                                    {editing ? (
                                        <input name="address" value={form.address} onChange={handleChange} placeholder="Street address" />
                                    ) : (
                                        <p>{user?.address?.address || '—'}</p>
                                    )}
                                </div>
                                <div className="field-group">
                                    <label>City</label>
                                    {editing ? (
                                        <input name="city" value={form.city} onChange={handleChange} />
                                    ) : (
                                        <p>{user?.address?.city || '—'}</p>
                                    )}
                                </div>
                                <div className="field-group">
                                    <label>Postal Code</label>
                                    {editing ? (
                                        <input name="postalCode" value={form.postalCode} onChange={handleChange} />
                                    ) : (
                                        <p>{user?.address?.postalCode || '—'}</p>
                                    )}
                                </div>
                                <div className="field-group">
                                    <label>District</label>
                                    {editing ? (
                                        <input name="district" value={form.district} onChange={handleChange} />
                                    ) : (
                                        <p>{user?.address?.district || '—'}</p>
                                    )}
                                </div>
                            </div>

                            {editing && (
                                <>
                                    <div className="section-header" style={{ marginTop: '2rem' }}>
                                        <h2><FiLock /> Change Password (Optional)</h2>
                                    </div>
                                    <div className="profile-fields">
                                        <div className="field-group">
                                            <label>Current Password</label>
                                            <input name="currentPassword" type="password" value={form.currentPassword}
                                                onChange={handleChange} placeholder="Enter current password" />
                                        </div>
                                        <div className="field-group">
                                            <label>New Password</label>
                                            <input name="newPassword" type="password" value={form.newPassword}
                                                onChange={handleChange} placeholder="At least 6 characters" />
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {/* ── Orders Tab ── */}
                    {activeTab === 'orders' && (
                        <div className="profile-section">
                            <div className="section-header">
                                <h2><FiPackage /> Order History</h2>
                            </div>
                            {loadingOrders ? (
                                <div className="profile-loading"><div className="loading-spinner" /></div>
                            ) : orders.length === 0 ? (
                                <div className="profile-empty">
                                    <FiPackage size={48} />
                                    <h3>No orders yet</h3>
                                    <p>Your order history will appear here once you make a purchase.</p>
                                    <Link to="/products" className="auth-submit-btn" style={{ display: 'inline-block', textDecoration: 'none', textAlign: 'center', maxWidth: '200px' }}>
                                        Start Shopping
                                    </Link>
                                </div>
                            ) : (
                                <div className="orders-list">
                                    {orders.map(order => (
                                        <div key={order._id} className="order-card">
                                            <div className="order-header">
                                                <div>
                                                    <span className="order-id">#{order._id.slice(-8).toUpperCase()}</span>
                                                    <span className="order-date">
                                                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                                                            year: 'numeric', month: 'short', day: 'numeric'
                                                        })}
                                                    </span>
                                                </div>
                                                <span className="order-status" style={{
                                                    background: `${STATUS_COLORS[order.status]}20`,
                                                    color: STATUS_COLORS[order.status],
                                                    border: `1px solid ${STATUS_COLORS[order.status]}40`,
                                                }}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <div className="order-items-preview">
                                                {order.orderItems.map((item, i) => (
                                                    <div key={i} className="order-item-mini">
                                                        <span>{item.name}</span>
                                                        <span className="order-item-qty">×{item.quantity}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="order-footer">
                                                <span className="order-total">Rs. {order.totalPrice?.toLocaleString()}</span>
                                                <span className="order-payment">{order.paymentMethod === 'cod' ? 'Cash on Delivery' :
                                                    order.paymentMethod === 'bank_transfer' ? 'Bank Transfer' : 'Card'}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Wishlist Tab ── */}
                    {activeTab === 'wishlist' && (
                        <div className="profile-section">
                            <div className="section-header">
                                <h2><FiHeart /> My Wishlist</h2>
                            </div>
                            {loadingWishlist ? (
                                <div className="profile-loading"><div className="loading-spinner" /></div>
                            ) : wishlist.length === 0 ? (
                                <div className="profile-empty">
                                    <FiHeart size={48} />
                                    <h3>Your wishlist is empty</h3>
                                    <p>Save products you love for later by clicking the heart icon.</p>
                                    <Link to="/products" className="auth-submit-btn" style={{ display: 'inline-block', textDecoration: 'none', textAlign: 'center', maxWidth: '200px' }}>
                                        Browse Products
                                    </Link>
                                </div>
                            ) : (
                                <div className="wishlist-grid">
                                    {wishlist.map(product => (
                                        <div key={product._id} className="wishlist-card">
                                            <Link to={`/products/${product.slug}`} className="wishlist-image">
                                                {product.images?.[0] ? (
                                                    <img src={product.images[0]} alt={product.name} />
                                                ) : (
                                                    <div className="wishlist-placeholder">{product.name?.[0]}</div>
                                                )}
                                            </Link>
                                            <div className="wishlist-info">
                                                <Link to={`/products/${product.slug}`} className="wishlist-name">{product.name}</Link>
                                                <div className="wishlist-price">
                                                    <span>Rs. {product.price?.toLocaleString()}</span>
                                                    {product.compareAtPrice > product.price && (
                                                        <span className="wishlist-compare">Rs. {product.compareAtPrice?.toLocaleString()}</span>
                                                    )}
                                                </div>
                                                <span className={`wishlist-stock ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                                                    {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                                                </span>
                                            </div>
                                            <button className="wishlist-remove" onClick={() => handleRemoveWishlist(product._id)} title="Remove from wishlist">
                                                <FiTrash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
};

export default ProfilePage;
