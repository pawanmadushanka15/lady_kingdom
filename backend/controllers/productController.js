const Product = require('../models/Product');
const Category = require('../models/Category');
const { getDescendantIds } = require('./categoryController');
const slugify = require('slugify');
const fs = require('fs');
const path = require('path');

// @desc    Get all products with search, filter, pagination
// @route   GET /api/products
const getProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        let query = {};

        // Search
        if (req.query.search) {
            query.$or = [
                { name: { $regex: req.query.search, $options: 'i' } },
                { description: { $regex: req.query.search, $options: 'i' } },
            ];
        }

        // Category filter — includes all descendant categories
        if (req.query.category) {
            const mongoose = require('mongoose');
            let categoryId = req.query.category;

            // Check if it's a valid ObjectId
            if (mongoose.Types.ObjectId.isValid(categoryId)) {
                const descendantIds = await getDescendantIds(categoryId);
                query.category = { $in: descendantIds };
            } else {
                // Try to find by slug
                const cat = await Category.findOne({ slug: categoryId });
                if (cat) {
                    const descendantIds = await getDescendantIds(cat._id);
                    query.category = { $in: descendantIds };
                }
            }
        }

        // Price range filter
        if (req.query.minPrice || req.query.maxPrice) {
            query.price = {};
            if (req.query.minPrice) query.price.$gte = parseFloat(req.query.minPrice);
            if (req.query.maxPrice) query.price.$lte = parseFloat(req.query.maxPrice);
        }

        // Size filter
        if (req.query.size) {
            query.sizes = { $in: req.query.size.split(',') };
        }

        // Sort
        let sort = {};
        switch (req.query.sort) {
            case 'price_asc':
                sort = { price: 1 };
                break;
            case 'price_desc':
                sort = { price: -1 };
                break;
            case 'newest':
                sort = { createdAt: -1 };
                break;
            case 'rating':
                sort = { rating: -1 };
                break;
            default:
                sort = { createdAt: -1 };
        }

        const total = await Product.countDocuments(query);
        const products = await Product.find(query)
            .populate('category', 'name slug')
            .sort(sort)
            .skip(skip)
            .limit(limit);

        res.json({
            products,
            page,
            pages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get featured products
// @route   GET /api/products/featured
const getFeaturedProducts = async (req, res) => {
    try {
        const products = await Product.find({ featured: true })
            .populate('category', 'name slug')
            .limit(8);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single product by slug
// @route   GET /api/products/:slug
const getProductBySlug = async (req, res) => {
    try {
        const product = await Product.findOne({ slug: req.params.slug })
            .populate('category', 'name slug');
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single product by ID
// @route   GET /api/products/id/:id
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('category', 'name slug');
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create product (admin)
// @route   POST /api/products
const createProduct = async (req, res) => {
    try {
        const { name, description, price, compareAtPrice, category, sizes, colors, stock, featured } = req.body;

        const slug = slugify(name, { lower: true, strict: true }) + '-' + Date.now();

        const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

        const product = await Product.create({
            name,
            slug,
            description,
            price: parseFloat(price),
            compareAtPrice: parseFloat(compareAtPrice) || 0,
            category,
            images,
            sizes: sizes ? (typeof sizes === 'string' ? sizes.split(',').map(s => s.trim()) : sizes) : [],
            colors: colors ? (typeof colors === 'string' ? colors.split(',').map(c => c.trim()) : colors) : [],
            stock: parseInt(stock) || 0,
            featured: featured === 'true' || featured === true,
        });

        const populated = await Product.findById(product._id).populate('category', 'name slug');
        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update product (admin)
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const { name, description, price, compareAtPrice, category, sizes, colors, stock, featured, existingImages } = req.body;

        if (name) {
            product.name = name;
            product.slug = slugify(name, { lower: true, strict: true }) + '-' + Date.now();
        }
        if (description) product.description = description;
        if (price) product.price = parseFloat(price);
        if (compareAtPrice !== undefined) product.compareAtPrice = parseFloat(compareAtPrice) || 0;
        if (category) product.category = category;
        if (sizes) product.sizes = typeof sizes === 'string' ? sizes.split(',').map(s => s.trim()) : sizes;
        if (colors) product.colors = typeof colors === 'string' ? colors.split(',').map(c => c.trim()) : colors;
        if (stock !== undefined) product.stock = parseInt(stock);
        if (featured !== undefined) product.featured = featured === 'true' || featured === true;

        // Handle images
        let images = existingImages ? (typeof existingImages === 'string' ? JSON.parse(existingImages) : existingImages) : product.images;
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => `/uploads/${file.filename}`);
            images = [...images, ...newImages];
        }
        product.images = images;

        const updated = await product.save();
        const populated = await Product.findById(updated._id).populate('category', 'name slug');
        res.json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete product (admin)
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Delete associated images
        product.images.forEach(img => {
            const filePath = path.join(__dirname, '..', img);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });

        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getProducts,
    getFeaturedProducts,
    getProductBySlug,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};
