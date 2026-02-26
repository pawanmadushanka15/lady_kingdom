import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiX, FiChevronDown, FiChevronRight } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import { getProducts, getCategoryTree } from '../services/api';
import '../styles/products.css';

const ProductsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]); // tree
    const [allCats, setAllCats] = useState([]); // flat for slug lookup
    const [loading, setLoading] = useState(true);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [expandedGroups, setExpandedGroups] = useState({});

    const page = parseInt(searchParams.get('page')) || 1;
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const sort = searchParams.get('sort') || 'newest';
    const minPrice = searchParams.get('minPrice') || '';
    const maxPrice = searchParams.get('maxPrice') || '';

    useEffect(() => {
        getCategoryTree().then(res => {
            setCategories(res.data);
            // Flatten for slug lookup
            const flat = [];
            const flatten = (cats) => {
                cats.forEach(c => {
                    flat.push(c);
                    if (c.children) flatten(c.children);
                });
            };
            flatten(res.data);
            setAllCats(flat);
        }).catch(console.error);
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                // Use slug directly — backend now resolves slugs
                const params = { page, limit: 12, sort };
                if (search) params.search = search;
                if (category) params.category = category;
                if (minPrice) params.minPrice = minPrice;
                if (maxPrice) params.maxPrice = maxPrice;

                const { data } = await getProducts(params);
                setProducts(data.products);
                setTotalPages(data.pages);
                setTotal(data.total);
            } catch (err) {
                console.error('Error fetching products:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [page, search, category, sort, minPrice, maxPrice]);

    const updateParams = (key, value) => {
        const params = new URLSearchParams(searchParams);
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        if (key !== 'page') params.set('page', '1');
        setSearchParams(params);
    };

    const clearFilters = () => {
        setSearchParams({});
    };

    const toggleGroup = (catId) => {
        setExpandedGroups(prev => ({ ...prev, [catId]: !prev[catId] }));
    };

    // Find active category name for header
    const activeCategory = allCats.find(c => c.slug === category);

    return (
        <main className="products-page">
            <div className="products-header">
                <div className="products-header-content">
                    <h1>{activeCategory ? activeCategory.name : search ? `Search: "${search}"` : 'All Products'}</h1>
                    <p>{total} product{total !== 1 ? 's' : ''} found</p>
                </div>
            </div>

            <div className="products-container">
                <button className="filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)}>
                    <FiFilter size={18} /> Filters
                </button>

                <aside className={`filters-sidebar ${filtersOpen ? 'active' : ''}`}>
                    <div className="filters-header">
                        <h3>Filters</h3>
                        <button onClick={() => setFiltersOpen(false)} className="filters-close"><FiX size={20} /></button>
                    </div>

                    {/* Search */}
                    <div className="filter-group">
                        <label>Search</label>
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => updateParams('search', e.target.value)}
                        />
                    </div>

                    {/* Categories — Grouped */}
                    <div className="filter-group">
                        <label>Category</label>
                        <button
                            className={`filter-option ${!category ? 'active' : ''}`}
                            onClick={() => updateParams('category', '')}
                        >
                            All Categories
                        </button>
                        {categories.map(cat => (
                            <div key={cat._id} className="filter-category-group">
                                <div className="filter-category-parent">
                                    <button
                                        className={`filter-option ${category === cat.slug ? 'active' : ''}`}
                                        onClick={() => updateParams('category', cat.slug)}
                                    >
                                        {cat.name}
                                    </button>
                                    {cat.children && cat.children.length > 0 && (
                                        <button
                                            className="filter-expand-btn"
                                            onClick={() => toggleGroup(cat._id)}
                                        >
                                            {expandedGroups[cat._id]
                                                ? <FiChevronDown size={14} />
                                                : <FiChevronRight size={14} />}
                                        </button>
                                    )}
                                </div>
                                {expandedGroups[cat._id] && cat.children && (
                                    <div className="filter-subcategories">
                                        {cat.children.map(child => (
                                            <div key={child._id}>
                                                <button
                                                    className={`filter-option filter-sub ${category === child.slug ? 'active' : ''}`}
                                                    onClick={() => updateParams('category', child.slug)}
                                                >
                                                    {child.name}
                                                </button>
                                                {child.children && child.children.length > 0 && (
                                                    <div className="filter-sub-subcategories">
                                                        {child.children.map(sub => (
                                                            <button
                                                                key={sub._id}
                                                                className={`filter-option filter-sub-sub ${category === sub.slug ? 'active' : ''}`}
                                                                onClick={() => updateParams('category', sub.slug)}
                                                            >
                                                                {sub.name}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Price Range */}
                    <div className="filter-group">
                        <label>Price Range (Rs.)</label>
                        <div className="price-inputs">
                            <input
                                type="number"
                                placeholder="Min"
                                value={minPrice}
                                onChange={(e) => updateParams('minPrice', e.target.value)}
                            />
                            <span>—</span>
                            <input
                                type="number"
                                placeholder="Max"
                                value={maxPrice}
                                onChange={(e) => updateParams('maxPrice', e.target.value)}
                            />
                        </div>
                    </div>

                    {(search || category || minPrice || maxPrice) && (
                        <button className="clear-filters" onClick={clearFilters}>
                            <FiX size={14} /> Clear All Filters
                        </button>
                    )}
                </aside>

                <div className="products-main">
                    <div className="products-toolbar">
                        <div className="sort-select">
                            <select value={sort} onChange={(e) => updateParams('sort', e.target.value)}>
                                <option value="newest">Newest First</option>
                                <option value="price_asc">Price: Low to High</option>
                                <option value="price_desc">Price: High to Low</option>
                                <option value="rating">Top Rated</option>
                            </select>
                            <FiChevronDown size={16} />
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-container"><div className="loading-spinner"></div></div>
                    ) : products.length === 0 ? (
                        <div className="no-products">
                            <h3>No products found</h3>
                            <p>Try adjusting your filters or search terms.</p>
                            <button className="btn btn-outline" onClick={clearFilters}>Clear Filters</button>
                        </div>
                    ) : (
                        <>
                            <div className="products-grid">
                                {products.map(product => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>

                            {totalPages > 1 && (
                                <div className="pagination">
                                    {[...Array(totalPages)].map((_, i) => (
                                        <button
                                            key={i + 1}
                                            className={`pagination-btn ${page === i + 1 ? 'active' : ''}`}
                                            onClick={() => updateParams('page', String(i + 1))}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </main>
    );
};

export default ProductsPage;
