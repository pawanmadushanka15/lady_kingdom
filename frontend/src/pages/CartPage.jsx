import { Link } from 'react-router-dom';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import '../styles/cart.css';

const CartPage = () => {
    const { cartItems, removeFromCart, updateQuantity, subtotal, shipping, total } = useCart();

    if (cartItems.length === 0) {
        return (
            <main className="cart-page">
                <div className="cart-empty">
                    <FiShoppingBag size={64} />
                    <h2>Your cart is empty</h2>
                    <p>Looks like you haven't added anything to your cart yet.</p>
                    <Link to="/products" className="btn btn-primary">
                        Start Shopping <FiArrowRight />
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="cart-page">
            <div className="cart-container">
                <h1 className="cart-title">Shopping Cart</h1>

                <div className="cart-layout">
                    <div className="cart-items">
                        {cartItems.map(item => {
                            const key = `${item._id}-${item.size}-${item.color}`;
                            return (
                                <div key={key} className="cart-item">
                                    <div className="cart-item-image">
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} />
                                        ) : (
                                            <div className="cart-item-placeholder">
                                                {item.name.substring(0, 2).toUpperCase()}
                                            </div>
                                        )}
                                    </div>
                                    <div className="cart-item-info">
                                        <Link to={`/products/${item.slug}`} className="cart-item-name">{item.name}</Link>
                                        <div className="cart-item-meta">
                                            {item.size && <span>Size: {item.size}</span>}
                                            {item.color && <span>Color: {item.color}</span>}
                                        </div>
                                        <span className="cart-item-price">Rs. {item.price.toLocaleString()}</span>
                                    </div>
                                    <div className="cart-item-actions">
                                        <div className="quantity-control">
                                            <button onClick={() => updateQuantity(item._id, item.size, item.color, item.quantity - 1)}>
                                                <FiMinus size={14} />
                                            </button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item._id, item.size, item.color, item.quantity + 1)}>
                                                <FiPlus size={14} />
                                            </button>
                                        </div>
                                        <span className="cart-item-subtotal">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                                        <button
                                            className="cart-item-remove"
                                            onClick={() => removeFromCart(item._id, item.size, item.color)}
                                        >
                                            <FiTrash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="cart-summary">
                        <h3>Order Summary</h3>
                        <div className="summary-row">
                            <span>Subtotal</span>
                            <span>Rs. {subtotal.toLocaleString()}</span>
                        </div>
                        <div className="summary-row">
                            <span>Shipping</span>
                            <span>{shipping === 0 ? 'Free' : `Rs. ${shipping.toLocaleString()}`}</span>
                        </div>
                        {shipping === 0 && (
                            <div className="free-shipping-note">✨ You qualify for free shipping!</div>
                        )}
                        <div className="summary-row total">
                            <span>Total</span>
                            <span>Rs. {total.toLocaleString()}</span>
                        </div>
                        <Link to="/checkout" className="btn btn-primary checkout-btn">
                            Proceed to Checkout <FiArrowRight />
                        </Link>
                        <Link to="/products" className="continue-shopping">
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default CartPage;
