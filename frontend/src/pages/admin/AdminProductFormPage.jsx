import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiUpload, FiX } from 'react-icons/fi';
import { getProductById, createProduct, updateProduct, getCategories } from '../../services/api';
import toast from 'react-hot-toast';

const AdminProductFormPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [imageFiles, setImageFiles] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [form, setForm] = useState({
        name: '', description: '', price: '', compareAtPrice: '',
        category: '', sizes: '', colors: '', stock: '', featured: false,
    });

    useEffect(() => {
        // Fetch flat categories with parent info for hierarchical display
        getCategories().then(res => {
            // Sort: parents first, then children grouped under parents
            const data = res.data;
            const parents = data.filter(c => !c.parent);
            const sorted = [];
            parents.sort((a, b) => a.name.localeCompare(b.name));
            parents.forEach(p => {
                sorted.push(p);
                const children = data.filter(c => {
                    const pid = typeof c.parent === 'object' ? c.parent?._id : c.parent;
                    return pid === p._id;
                });
                children.sort((a, b) => a.name.localeCompare(b.name));
                children.forEach(child => {
                    sorted.push(child);
                    const grandchildren = data.filter(c => {
                        const pid = typeof c.parent === 'object' ? c.parent?._id : c.parent;
                        return pid === child._id;
                    });
                    grandchildren.sort((a, b) => a.name.localeCompare(b.name));
                    grandchildren.forEach(gc => sorted.push(gc));
                });
            });
            setCategories(sorted);
        }).catch(console.error);
        if (isEdit) {
            getProductById(id).then(res => {
                const p = res.data;
                setForm({
                    name: p.name, description: p.description,
                    price: String(p.price), compareAtPrice: String(p.compareAtPrice || ''),
                    category: p.category?._id || p.category || '',
                    sizes: p.sizes?.join(', ') || '', colors: p.colors?.join(', ') || '',
                    stock: String(p.stock), featured: p.featured,
                });
                setExistingImages(p.images || []);
            }).catch(console.error);
        }
    }, [id, isEdit]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setImageFiles(prev => [...prev, ...files]);
    };

    const removeNewImage = (index) => {
        setImageFiles(prev => prev.filter((_, i) => i !== index));
    };

    const removeExistingImage = (index) => {
        setExistingImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('name', form.name);
            formData.append('description', form.description);
            formData.append('price', form.price);
            formData.append('compareAtPrice', form.compareAtPrice || '0');
            formData.append('category', form.category);
            formData.append('sizes', form.sizes);
            formData.append('colors', form.colors);
            formData.append('stock', form.stock);
            formData.append('featured', form.featured);

            if (isEdit) {
                formData.append('existingImages', JSON.stringify(existingImages));
            }

            imageFiles.forEach(file => {
                formData.append('images', file);
            });

            if (isEdit) {
                await updateProduct(id, formData);
                toast.success('Product updated');
            } else {
                await createProduct(formData);
                toast.success('Product created');
            }

            navigate('/admin/products');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-form-page">
            <h1 className="admin-page-heading">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>

            <form className="admin-form" onSubmit={handleSubmit}>
                <div className="form-grid">
                    <div className="form-main">
                        <div className="form-card">
                            <h3>Basic Information</h3>
                            <div className="form-group">
                                <label htmlFor="name">Product Name *</label>
                                <input id="name" name="name" value={form.name} onChange={handleChange} required
                                    placeholder="Enter product name" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="description">Description *</label>
                                <textarea id="description" name="description" value={form.description}
                                    onChange={handleChange} required rows={4} placeholder="Product description..." />
                            </div>
                        </div>

                        <div className="form-card">
                            <h3>Pricing & Stock</h3>
                            <div className="form-row two-col">
                                <div className="form-group">
                                    <label htmlFor="price">Price (Rs.) *</label>
                                    <input id="price" name="price" type="number" value={form.price}
                                        onChange={handleChange} required min="0" placeholder="0" />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="compareAtPrice">Compare at Price (Rs.)</label>
                                    <input id="compareAtPrice" name="compareAtPrice" type="number"
                                        value={form.compareAtPrice} onChange={handleChange} min="0" placeholder="0" />
                                </div>
                            </div>
                            <div className="form-group">
                                <label htmlFor="stock">Stock Quantity *</label>
                                <input id="stock" name="stock" type="number" value={form.stock}
                                    onChange={handleChange} required min="0" placeholder="0" />
                            </div>
                        </div>

                        <div className="form-card">
                            <h3>Variants</h3>
                            <div className="form-group">
                                <label htmlFor="sizes">Sizes (comma-separated)</label>
                                <input id="sizes" name="sizes" value={form.sizes} onChange={handleChange}
                                    placeholder="S, M, L, XL" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="colors">Colors (comma-separated)</label>
                                <input id="colors" name="colors" value={form.colors} onChange={handleChange}
                                    placeholder="Red, Blue, Black" />
                            </div>
                        </div>

                        <div className="form-card">
                            <h3>Images</h3>
                            {existingImages.length > 0 && (
                                <div className="image-preview-grid">
                                    {existingImages.map((img, i) => (
                                        <div key={`existing-${i}`} className="image-preview">
                                            <img src={img} alt={`Product ${i + 1}`} />
                                            <button type="button" className="image-remove" onClick={() => removeExistingImage(i)}>
                                                <FiX size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {imageFiles.length > 0 && (
                                <div className="image-preview-grid">
                                    {imageFiles.map((file, i) => (
                                        <div key={`new-${i}`} className="image-preview">
                                            <img src={URL.createObjectURL(file)} alt={`New ${i + 1}`} />
                                            <button type="button" className="image-remove" onClick={() => removeNewImage(i)}>
                                                <FiX size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <label className="upload-area">
                                <FiUpload size={24} />
                                <span>Click to upload images</span>
                                <span className="upload-hint">JPEG, PNG, WebP — Max 5MB</span>
                                <input type="file" multiple accept="image/*" onChange={handleFileChange} hidden />
                            </label>
                        </div>
                    </div>

                    <div className="form-sidebar">
                        <div className="form-card">
                            <h3>Organization</h3>
                            <div className="form-group">
                                <label htmlFor="category">Category *</label>
                                <select id="category" name="category" value={form.category}
                                    onChange={handleChange} required>
                                    <option value="">Select category</option>
                                    {categories.map(cat => (
                                        <option key={cat._id} value={cat._id}>
                                            {cat.level > 0 ? '— '.repeat(cat.level) : ''}{cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group checkbox-group">
                                <label>
                                    <input type="checkbox" name="featured" checked={form.featured}
                                        onChange={handleChange} />
                                    <span>Featured Product</span>
                                </label>
                            </div>
                        </div>

                        <div className="form-card">
                            <button type="submit" className="btn btn-primary full-width" disabled={loading}>
                                {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
                            </button>
                            <button type="button" className="btn btn-outline full-width"
                                onClick={() => navigate('/admin/products')} style={{ marginTop: '0.5rem' }}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AdminProductFormPage;
