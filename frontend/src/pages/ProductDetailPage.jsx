import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiShoppingBag, FiStar, FiCheck, FiX, FiChevronLeft } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { getProductBySlug, getProducts } from '../services/api';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';
import '../styles/product-detail.css';

const ProductDetailPage = () => {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            try {
                const { data } = await getProductBySlug(slug);
                setProduct(data);
                setSelectedSize(data.sizes?.[0] || '');
                setSelectedColor(data.colors?.[0] || '');
                setSelectedImage(0);
                setQuantity(1);

                // Fetch related products
                if (data.category) {
                    const catId = data.category._id || data.category;
                    const { data: relData } = await getProducts({ category: catId, limit: 4 });
                    setRelated(relData.products.filter(p => p._id !== data._id).slice(0, 4));
                }
            } catch (err) {
                console.error('Error fetching product:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
        window.scrollTo(0, 0);
    }, [slug]);

    const handleAddToCart = () => {
        if (product.stock === 0) return;
        addToCart(product, quantity, selectedSize, selectedColor);
        toast.success(`${product.name} added to cart!`);
    };

    const discount = product?.compareAtPrice > 0
        ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
        : 0;

    const placeholderBgs = [
        'linear-gradient(135deg, #e91e90 0%, #7b1fa2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    ];

    if (loading) {
        return (
            <main className="product-detail-page">
                <div className="loading-container"><div className="loading-spinner"></div></div>
            </main>
        );
    }

    if (!product) {
        return (
            <main className="product-detail-page">
                <div className="not-found">
                    <h2>Product Not Found</h2>
                    <Link to="/products" className="btn btn-primary">Back to Shop</Link>
                </div>
            </main>
        );
    }

    return (
        <main className="product-detail-page">
            <div className="detail-container">
                <Link to="/products" className="back-link"><FiChevronLeft /> Back to Products</Link>

                <div className="detail-grid">
                    {/* Image Gallery */}
                    <div className="detail-images">
                        <div className="detail-main-image">
                            {product.images && product.images.length > 0 ? (
                                <img src={product.images[selectedImage]} alt={product.name} />
                            ) : (
                                <div className="detail-placeholder" style={{ background: placeholderBgs[0] }}>
                                    <span>{product.name.substring(0, 2).toUpperCase()}</span>
                                </div>
                            )}
                            {discount > 0 && <span className="detail-badge">-{discount}%</span>}
                        </div>
                        {product.images && product.images.length > 1 && (
                            <div className="detail-thumbnails">
                                {product.images.map((img, i) => (
                                    <button
                                        key={i}
                                        className={`detail-thumb ${selectedImage === i ? 'active' : ''}`}
                                        onClick={() => setSelectedImage(i)}
                                    >
                                        <img src={img} alt={`${product.name} ${i + 1}`} />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="detail-info">
                        {product.category && (
                            <Link to={`/products?category=${product.category.slug}`} className="detail-category">
                                {product.category.name}
                            </Link>
                        )}
                        <h1 className="detail-name">{product.name}</h1>

                        <div className="detail-rating">
                            {[...Array(5)].map((_, i) => (
                                <FiStar key={i} size={16} className={i < Math.round(product.rating) ? 'star-filled' : 'star-empty'} />
                            ))}
                            <span>({product.numReviews} reviews)</span>
                        </div>

                        <div className="detail-price">
                            <span className="current-price">Rs. {product.price.toLocaleString()}</span>
                            {product.compareAtPrice > 0 && (
                                <span className="compare-price">Rs. {product.compareAtPrice.toLocaleString()}</span>
                            )}
                            {discount > 0 && <span className="discount-tag">Save {discount}%</span>}
                        </div>

                        <div className="detail-stock">
                            {product.stock > 0 ? (
                                <span className="in-stock"><FiCheck size={14} /> In Stock ({product.stock} available)</span>
                            ) : (
                                <span className="out-of-stock"><FiX size={14} /> Out of Stock</span>
                            )}
                        </div>

                        <p className="detail-description">{product.description}</p>

                        {/* Size Selector */}
                        {product.sizes && product.sizes.length > 0 && (
                            <div className="detail-option">
                                <label>Size</label>
                                <div className="option-buttons">
                                    {product.sizes.map(size => (
                                        <button
                                            key={size}
                                            className={`option-btn ${selectedSize === size ? 'active' : ''}`}
                                            onClick={() => setSelectedSize(size)}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Color Selector */}
                        {product.colors && product.colors.length > 0 && (
                            <div className="detail-option">
                                <label>Color</label>
                                <div className="option-buttons">
                                    {product.colors.map(color => (
                                        <button
                                            key={color}
                                            className={`option-btn ${selectedColor === color ? 'active' : ''}`}
                                            onClick={() => setSelectedColor(color)}
                                        >
                                            {color}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Quantity */}
                        <div className="detail-option">
                            <label>Quantity</label>
                            <div className="quantity-control">
                                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                                <span>{quantity}</span>
                                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
                            </div>
                        </div>

                        <button
                            className="btn btn-primary add-to-cart-btn"
                            onClick={handleAddToCart}
                            disabled={product.stock === 0}
                        >
                            <FiShoppingBag size={18} />
                            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                    </div>
                </div>

                {/* Related Products */}
                {related.length > 0 && (
                    <section className="related-section">
                        <h2>You May Also Like</h2>
                        <div className="products-grid">
                            {related.map(p => (
                                <ProductCard key={p._id} product={p} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
};

export default ProductDetailPage;
