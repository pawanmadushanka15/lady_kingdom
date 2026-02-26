import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw, FiHeadphones } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import { getFeaturedProducts, getCategoryTree } from '../services/api';
import '../styles/home.css';

const HomePage = () => {
    const [featured, setFeatured] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [prodRes, catRes] = await Promise.all([
                    getFeaturedProducts(),
                    getCategoryTree(),
                ]);
                setFeatured(prodRes.data);
                // Only show top-level categories on home page
                setCategories(catRes.data);
            } catch (err) {
                console.error('Error fetching home data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const categoryGradients = [
        'linear-gradient(135deg, #EC4899 0%, #7C3AED 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
        'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    ];

    return (
        <main className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-bg"></div>
                <div className="hero-content">
                    <span className="hero-tag">New Collection</span>
                    <h1 className="hero-title">
                        Everything you love,
                        <span className="hero-highlight"> all in one place</span>
                    </h1>
                    <p className="hero-desc">
                        Shop textiles, fashion, gifts, and lifestyle products designed for everyday style and comfort.
                    </p>
                    <div className="hero-actions">
                        <Link to="/products" className="btn btn-primary">
                            Shop Now <FiArrowRight />
                        </Link>
                        <Link to="/products?category=sarees" className="btn btn-outline">
                            View Sarees
                        </Link>
                    </div>
                </div>
                <div className="hero-visual">
                    <div className="hero-card hero-card-1">
                        <img src="/images/hero3.png" alt="Premium Silk" className="hero-card-img" />
                        <span>Premium Silk</span>
                    </div>
                    <div className="hero-card hero-card-2">
                        <img src="/images/hero2.png" alt="Handloom" className="hero-card-img" />
                        <span>sarees</span>
                    </div>
                    <div className="hero-card hero-card-3">
                        <img src="/images/hero-modern.png" alt="Modern Fits" className="hero-card-img" />
                        <span>Modern Fits</span>
                    </div>
                </div>
            </section>

            {/* Features Bar */}
            <section className="features-bar">
                <div className="features-container">
                    <div className="feature-item">
                        <FiTruck size={24} />
                        <div>
                            <h4>Free Shipping</h4>
                            <p>On orders over Rs. 5,000</p>
                        </div>
                    </div>
                    <div className="feature-item">
                        <FiShield size={24} />
                        <div>
                            <h4>Quality Assured</h4>
                            <p>100% genuine products</p>
                        </div>
                    </div>
                    <div className="feature-item">
                        <FiRefreshCw size={24} />
                        <div>
                            <h4>Easy Returns</h4>
                            <p>7-day return policy</p>
                        </div>
                    </div>
                    <div className="feature-item">
                        <FiHeadphones size={24} />
                        <div>
                            <h4>24/7 Support</h4>
                            <p>Dedicated help center</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Grid */}
            <section className="section categories-section">
                <div className="section-container">
                    <div className="section-header">
                        <span className="section-tag">Browse by Category</span>
                        <h2 className="section-title">Shop Our Collections</h2>
                    </div>
                    <div className="categories-grid">
                        {categories.map((cat, i) => (
                            <Link
                                key={cat._id}
                                to={`/products?category=${cat.slug}`}
                                className="category-card"
                            >
                                {cat.image ? (
                                    <img src={cat.image} alt={cat.name} className="category-card-bg-img" />
                                ) : (
                                    <div className="category-card-bg" style={{ background: categoryGradients[i % categoryGradients.length] }}></div>
                                )}
                                <div className="category-card-content">
                                    <h3>{cat.name}</h3>
                                    <span>Explore <FiArrowRight /></span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="section featured-section">
                <div className="section-container">
                    <div className="section-header">
                        <span className="section-tag">Curated For You</span>
                        <h2 className="section-title">Featured Products</h2>
                    </div>
                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                        </div>
                    ) : (
                        <div className="products-grid">
                            {featured.map(product => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                    )}
                    <div className="section-footer">
                        <Link to="/products" className="btn btn-outline">
                            View All Products <FiArrowRight />
                        </Link>
                    </div>
                </div>
            </section>

            {/* CTA Banner */}
            <section className="cta-section">
                <div className="cta-container">
                    <div className="cta-content">
                        <h2>Join the Lady Kingdom Family</h2>
                        <p>Subscribe to get exclusive offers, new arrivals updates, and styling tips delivered to your inbox.</p>
                        <form className="cta-form" onSubmit={(e) => e.preventDefault()}>
                            <input type="email" placeholder="Enter your email address" />
                            <button type="submit" className="btn btn-primary">Subscribe</button>
                        </form>
                    </div>
                </div>
            </section>
        </main>
    );
};

export default HomePage;
