import { Link } from 'react-router-dom';
import { FiShoppingBag, FiStar } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();

    const handleQuickAdd = (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product, 1, product.sizes?.[0] || '', product.colors?.[0] || '');
        toast.success(`${product.name} added to cart`);
    };

    const discount = product.compareAtPrice > 0
        ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
        : 0;

    const placeholderBg = [
        'linear-gradient(135deg, #e91e90 0%, #7b1fa2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
    ];
    const bgIndex = product.name.length % placeholderBg.length;

    return (
        <Link to={`/products/${product.slug}`} className="product-card">
            <div className="product-card-image">
                {product.images && product.images.length > 0 ? (
                    <img src={product.images[0]} alt={product.name} loading="lazy" />
                ) : (
                    <div className="product-card-placeholder" style={{ background: placeholderBg[bgIndex] }}>
                        <span>{product.name.substring(0, 2).toUpperCase()}</span>
                    </div>
                )}
                {discount > 0 && <span className="product-card-badge">-{discount}%</span>}
                {product.stock === 0 && <span className="product-card-badge out-of-stock">Sold Out</span>}
                <button
                    className="product-card-quick-add"
                    onClick={handleQuickAdd}
                    disabled={product.stock === 0}
                >
                    <FiShoppingBag size={16} />
                    <span>Quick Add</span>
                </button>
            </div>
            <div className="product-card-info">
                {product.category && (
                    <span className="product-card-category">{product.category.name || product.category}</span>
                )}
                <h3 className="product-card-name">{product.name}</h3>
                <div className="product-card-rating">
                    {[...Array(5)].map((_, i) => (
                        <FiStar
                            key={i}
                            size={12}
                            className={i < Math.round(product.rating) ? 'star-filled' : 'star-empty'}
                        />
                    ))}
                    <span>({product.numReviews})</span>
                </div>
                <div className="product-card-price">
                    <span className="current-price">Rs. {product.price.toLocaleString()}</span>
                    {product.compareAtPrice > 0 && (
                        <span className="compare-price">Rs. {product.compareAtPrice.toLocaleString()}</span>
                    )}
                </div>
            </div>
        </Link>
    );
};

export default ProductCard;
