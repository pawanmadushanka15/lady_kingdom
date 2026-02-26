import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { getProducts, deleteProduct } from '../../services/api';
import toast from 'react-hot-toast';

const AdminProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const navigate = useNavigate();

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const params = { page, limit: 10 };
            if (search) params.search = search;
            const { data } = await getProducts(params);
            setProducts(data.products);
            setTotalPages(data.pages);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchProducts(); }, [page, search]);

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"?`)) return;
        try {
            await deleteProduct(id);
            toast.success('Product deleted');
            fetchProducts();
        } catch (err) {
            toast.error('Failed to delete');
        }
    };

    return (
        <div className="admin-products-page">
            <div className="admin-page-header">
                <h1 className="admin-page-heading">Products</h1>
                <Link to="/admin/products/new" className="btn btn-primary">
                    <FiPlus size={16} /> Add Product
                </Link>
            </div>

            <div className="admin-search-bar">
                <FiSearch size={18} />
                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
            </div>

            {loading ? (
                <div className="loading-container"><div className="loading-spinner"></div></div>
            ) : (
                <>
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Featured</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(product => (
                                    <tr key={product._id}>
                                        <td>
                                            <div className="table-product">
                                                <div className="table-product-image">
                                                    {product.images?.[0] ? (
                                                        <img src={product.images[0]} alt={product.name} />
                                                    ) : (
                                                        <div className="table-placeholder">{product.name.substring(0, 2)}</div>
                                                    )}
                                                </div>
                                                <span>{product.name}</span>
                                            </div>
                                        </td>
                                        <td>{product.category?.name || '—'}</td>
                                        <td>Rs. {product.price.toLocaleString()}</td>
                                        <td>
                                            <span className={`stock-badge ${product.stock > 10 ? 'in-stock' : product.stock > 0 ? 'low-stock' : 'no-stock'}`}>
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td>{product.featured ? '⭐' : '—'}</td>
                                        <td>
                                            <div className="table-actions">
                                                <button className="action-btn edit" onClick={() => navigate(`/admin/products/edit/${product._id}`)}>
                                                    <FiEdit2 size={14} />
                                                </button>
                                                <button className="action-btn delete" onClick={() => handleDelete(product._id, product.name)}>
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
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

export default AdminProductsPage;
