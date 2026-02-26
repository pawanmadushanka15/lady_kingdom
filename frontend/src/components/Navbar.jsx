import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingBag, FiSearch, FiMenu, FiX, FiUser, FiChevronDown, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getCategoryTree } from '../services/api';
import '../styles/navbar.css';

/* ───── Navigation config ───── */
const NAV_GROUPS = {
    sarees: { label: 'Sarees', slug: 'sarees', mega: true },
    ladiesFashion: { label: 'Ladies Fashion', slug: 'ladies-fashion', mega: true },
    gentsFashion: { label: 'Gents Fashion', slug: 'gents-fashion', mega: true },
    accessories: { label: 'Accessories', slugs: ['bags-and-wallets', 'cosmetics'], mega: true, virtual: true },
};

const PRIMARY_SLUGS = ['sarees', 'ladies-fashion', 'gents-fashion', 'bags-and-wallets', 'cosmetics'];

const Navbar = () => {
    /* ── state ── */
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [categories, setCategories] = useState([]);
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [cartPreviewOpen, setCartPreviewOpen] = useState(false);

    const { cartItems, itemCount, subtotal, removeFromCart } = useCart();
    const { user, isAdmin, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const navRef = useRef(null);
    const searchRef = useRef(null);
    const cartPreviewRef = useRef(null);
    const hoverTimeout = useRef(null);
    const userDropdownRef = useRef(null);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const userHoverTimeout = useRef(null);

    /* ── fetch categories ── */
    useEffect(() => {
        getCategoryTree().then(res => setCategories(res.data)).catch(console.error);
    }, []);

    /* ── close everything on outside click ── */
    useEffect(() => {
        const handle = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
            if (cartPreviewRef.current && !cartPreviewRef.current.contains(e.target)) setCartPreviewOpen(false);
            if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) setUserDropdownOpen(false);
        };
        document.addEventListener('mousedown', handle);
        return () => document.removeEventListener('mousedown', handle);
    }, []);

    /* ── lock scroll on mobile menu ── */
    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [mobileOpen]);

    /* ── helpers ── */
    const handleSearch = useCallback((e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
            setSearchOpen(false);
        }
    }, [searchQuery, navigate]);

    const closeAll = useCallback(() => {
        setMobileOpen(false);
        setActiveDropdown(null);
        setCartPreviewOpen(false);
        setUserDropdownOpen(false);
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const openDropdown = (id) => {
        clearTimeout(hoverTimeout.current);
        setActiveDropdown(id);
    };
    const closeDropdown = () => {
        hoverTimeout.current = setTimeout(() => setActiveDropdown(null), 120);
    };

    /* ── derive nav data ── */
    const catBySlug = {};
    categories.forEach(c => { catBySlug[c.slug] = c; });

    const sarees = catBySlug['sarees'];
    const ladies = catBySlug['ladies-fashion'];
    const gents = catBySlug['gents-fashion'];
    const bagsWallets = catBySlug['bags-and-wallets'];
    const cosmetics = catBySlug['cosmetics'];
    const moreCategories = categories.filter(c => !PRIMARY_SLUGS.includes(c.slug));

    /* helper: render a mega-menu column */
    const renderMegaCol = (cat) => {
        if (!cat) return null;
        return (
            <div className="mega-col" key={cat._id}>
                <Link to={`/products?category=${cat.slug}`} className="mega-col-title" onClick={closeAll}>
                    {cat.name}
                </Link>
                {cat.children?.map(child => (
                    <div key={child._id}>
                        <Link to={`/products?category=${child.slug}`} className="mega-link" onClick={closeAll}>
                            {child.name}
                        </Link>
                        {child.children?.map(sub => (
                            <Link key={sub._id} to={`/products?category=${sub.slug}`} className="mega-link mega-sub" onClick={closeAll}>
                                {sub.name}
                            </Link>
                        ))}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <header className="navbar" ref={navRef}>
            <div className="navbar-container">

                {/* ── Mobile toggle ── */}
                <button className="nav-mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
                    {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
                </button>

                {/* ── Logo ── */}
                <Link to="/" className="nav-brand" onClick={closeAll}>
                    <img src="/logo.png" alt="Lady Kingdom" className="nav-brand-img" />
                    <span className="nav-brand-name">Lady Kingdom</span>
                </Link>

                {/* ── Desktop navigation ── */}
                <nav className={`nav-links ${mobileOpen ? 'is-open' : ''}`} role="navigation">
                    <Link to="/" className="nav-link" onClick={closeAll}>Home</Link>
                    <Link to="/products" className="nav-link" onClick={closeAll}>Shop</Link>

                    {/* Sarees mega menu */}
                    {sarees && (
                        <div className="nav-item has-mega"
                            onMouseEnter={() => openDropdown('sarees')}
                            onMouseLeave={closeDropdown}
                        >
                            <Link to={`/products?category=${sarees.slug}`} className="nav-link" onClick={closeAll}>
                                Sarees <FiChevronDown size={13} className={`chevron ${activeDropdown === 'sarees' ? 'rotate' : ''}`} />
                            </Link>
                            {activeDropdown === 'sarees' && sarees.children?.length > 0 && (
                                <div className="mega-menu" onMouseEnter={() => openDropdown('sarees')} onMouseLeave={closeDropdown}>
                                    <div className="mega-grid">
                                        {renderMegaCol(sarees)}
                                    </div>
                                    <div className="mega-footer">
                                        <Link to={`/products?category=${sarees.slug}`} className="mega-footer-link" onClick={closeAll}>
                                            View All Sarees →
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Ladies Fashion mega menu */}
                    {ladies && (
                        <div className="nav-item has-mega"
                            onMouseEnter={() => openDropdown('ladies')}
                            onMouseLeave={closeDropdown}
                        >
                            <Link to={`/products?category=${ladies.slug}`} className="nav-link" onClick={closeAll}>
                                Ladies Fashion <FiChevronDown size={13} className={`chevron ${activeDropdown === 'ladies' ? 'rotate' : ''}`} />
                            </Link>
                            {activeDropdown === 'ladies' && ladies.children?.length > 0 && (
                                <div className="mega-menu" onMouseEnter={() => openDropdown('ladies')} onMouseLeave={closeDropdown}>
                                    <div className="mega-grid mega-grid-2col">
                                        {renderMegaCol(ladies)}
                                    </div>
                                    <div className="mega-footer">
                                        <Link to={`/products?category=${ladies.slug}`} className="mega-footer-link" onClick={closeAll}>
                                            View All Ladies Fashion →
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Gents Fashion mega menu */}
                    {gents && (
                        <div className="nav-item has-mega"
                            onMouseEnter={() => openDropdown('gents')}
                            onMouseLeave={closeDropdown}
                        >
                            <Link to={`/products?category=${gents.slug}`} className="nav-link" onClick={closeAll}>
                                Gents Fashion <FiChevronDown size={13} className={`chevron ${activeDropdown === 'gents' ? 'rotate' : ''}`} />
                            </Link>
                            {activeDropdown === 'gents' && gents.children?.length > 0 && (
                                <div className="mega-menu" onMouseEnter={() => openDropdown('gents')} onMouseLeave={closeDropdown}>
                                    <div className="mega-grid">
                                        {renderMegaCol(gents)}
                                    </div>
                                    <div className="mega-footer">
                                        <Link to={`/products?category=${gents.slug}`} className="mega-footer-link" onClick={closeAll}>
                                            View All Gents Fashion →
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Accessories mega menu (Bags + Cosmetics) */}
                    {(bagsWallets || cosmetics) && (
                        <div className="nav-item has-mega"
                            onMouseEnter={() => openDropdown('accessories')}
                            onMouseLeave={closeDropdown}
                        >
                            <button className="nav-link nav-link-btn" tabIndex={0}>
                                Accessories <FiChevronDown size={13} className={`chevron ${activeDropdown === 'accessories' ? 'rotate' : ''}`} />
                            </button>
                            {activeDropdown === 'accessories' && (
                                <div className="mega-menu mega-menu-wide" onMouseEnter={() => openDropdown('accessories')} onMouseLeave={closeDropdown}>
                                    <div className="mega-grid mega-grid-2col">
                                        {bagsWallets && renderMegaCol(bagsWallets)}
                                        {cosmetics && renderMegaCol(cosmetics)}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* More dropdown */}
                    {moreCategories.length > 0 && (
                        <div className="nav-item has-mega"
                            onMouseEnter={() => openDropdown('more')}
                            onMouseLeave={closeDropdown}
                        >
                            <button className="nav-link nav-link-btn" tabIndex={0}>
                                More <FiChevronDown size={13} className={`chevron ${activeDropdown === 'more' ? 'rotate' : ''}`} />
                            </button>
                            {activeDropdown === 'more' && (
                                <div className="mega-menu mega-menu-simple" onMouseEnter={() => openDropdown('more')} onMouseLeave={closeDropdown}>
                                    <div className="simple-grid">
                                        {moreCategories.map(cat => (
                                            <Link key={cat._id} to={`/products?category=${cat.slug}`} className="mega-link" onClick={closeAll}>
                                                {cat.name}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </nav>

                {/* ── Actions ── */}
                <div className="nav-actions">
                    {/* Search */}
                    <div className={`nav-search-wrapper ${searchOpen ? 'is-expanded' : ''}`} ref={searchRef}>
                        {searchOpen ? (
                            <form className="nav-search-form" onSubmit={handleSearch}>
                                <input
                                    type="text"
                                    className="nav-search-input"
                                    placeholder="Search sarees, bags, cosmetics…"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    autoFocus
                                />
                                <button type="button" className="nav-search-close" onClick={() => setSearchOpen(false)} aria-label="Close search">
                                    <FiX size={16} />
                                </button>
                            </form>
                        ) : (
                            <button className="nav-icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search" title="Search">
                                <FiSearch size={19} />
                            </button>
                        )}
                    </div>

                    {/* User Auth */}
                    {user ? (
                        <div className="nav-user-wrapper"
                            onMouseEnter={() => { clearTimeout(userHoverTimeout.current); setUserDropdownOpen(true); }}
                            onMouseLeave={() => { userHoverTimeout.current = setTimeout(() => setUserDropdownOpen(false), 200); }}
                            ref={userDropdownRef}
                        >
                            <button className="nav-user-btn" aria-label="Account menu">
                                <span className="nav-user-avatar">{user.name?.charAt(0)?.toUpperCase()}</span>
                            </button>
                            {userDropdownOpen && (
                                <div className="nav-user-dropdown">
                                    <div className="user-dropdown-header">
                                        <span className="user-dropdown-name">{user.name}</span>
                                        <span className="user-dropdown-email">{user.email}</span>
                                    </div>
                                    <Link to="/account" className="user-dropdown-item" onClick={closeAll}>
                                        <FiUser size={15} /> My Profile
                                    </Link>
                                    <Link to="/account" className="user-dropdown-item" onClick={() => { closeAll(); }} state={{ tab: 'orders' }}>
                                        <FiShoppingBag size={15} /> My Orders
                                    </Link>
                                    {isAdmin && (
                                        <Link to="/admin" className="user-dropdown-item" onClick={closeAll}>
                                            <FiUser size={15} /> Admin Panel
                                        </Link>
                                    )}
                                    <button className="user-dropdown-item user-dropdown-logout" onClick={() => { handleLogout(); closeAll(); }}>
                                        <FiX size={15} /> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link to="/login" className="nav-login-link" onClick={closeAll}>
                            <FiUser size={17} />
                            <span>Login</span>
                        </Link>
                    )}

                    {/* Cart with preview */}
                    <div className="nav-cart-wrapper"
                        ref={cartPreviewRef}
                        onMouseEnter={() => setCartPreviewOpen(true)}
                        onMouseLeave={() => setCartPreviewOpen(false)}
                    >
                        <Link to="/cart" className="nav-icon-btn cart-icon" title="Shopping Cart" aria-label="Shopping Cart" onClick={closeAll}>
                            <FiShoppingBag size={19} />
                            {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
                        </Link>

                        {/* Mini cart preview */}
                        {cartPreviewOpen && cartItems.length > 0 && (
                            <div className="cart-preview">
                                <div className="cart-preview-header">
                                    <span>Cart ({itemCount} item{itemCount !== 1 ? 's' : ''})</span>
                                </div>
                                <div className="cart-preview-items">
                                    {cartItems.slice(0, 3).map((item, i) => (
                                        <div className="cart-preview-item" key={`${item._id}-${item.size}-${item.color}-${i}`}>
                                            <div className="cart-preview-thumb">
                                                {item.image
                                                    ? <img src={item.image} alt={item.name} />
                                                    : <span className="cart-preview-initial">{item.name?.[0]}</span>
                                                }
                                            </div>
                                            <div className="cart-preview-info">
                                                <span className="cart-preview-name">{item.name}</span>
                                                <span className="cart-preview-meta">
                                                    {item.quantity} × Rs. {item.price?.toLocaleString()}
                                                </span>
                                            </div>
                                            <button className="cart-preview-remove" onClick={() => removeFromCart(item._id, item.size, item.color)}
                                                aria-label="Remove item">
                                                <FiTrash2 size={13} />
                                            </button>
                                        </div>
                                    ))}
                                    {cartItems.length > 3 && (
                                        <p className="cart-preview-more">+{cartItems.length - 3} more item{cartItems.length - 3 > 1 ? 's' : ''}</p>
                                    )}
                                </div>
                                <div className="cart-preview-footer">
                                    <span className="cart-preview-total">Subtotal: <strong>Rs. {subtotal.toLocaleString()}</strong></span>
                                    <Link to="/cart" className="cart-preview-btn" onClick={closeAll}>View Cart</Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile overlay */}
            {mobileOpen && <div className="nav-overlay" onClick={closeAll} />}
        </header>
    );
};

export default Navbar;
