const Category = require('../models/Category');
const slugify = require('slugify');

// @desc    Get all categories (flat or tree)
// @route   GET /api/categories?tree=true
const getCategories = async (req, res) => {
    try {
        if (req.query.tree === 'true') {
            // Return hierarchical tree
            const all = await Category.find().sort('name').lean();
            const map = {};
            const roots = [];

            // Build lookup map
            all.forEach(cat => {
                cat.children = [];
                map[cat._id.toString()] = cat;
            });

            // Build tree
            all.forEach(cat => {
                if (cat.parent) {
                    const parentId = cat.parent.toString();
                    if (map[parentId]) {
                        map[parentId].children.push(cat);
                    }
                } else {
                    roots.push(cat);
                }
            });

            res.json(roots);
        } else {
            // Return flat list (backward compatible)
            const categories = await Category.find().sort('name').populate('parent', 'name slug');
            res.json(categories);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single category
// @route   GET /api/categories/:slug
const getCategoryBySlug = async (req, res) => {
    try {
        const category = await Category.findOne({ slug: req.params.slug })
            .populate('parent', 'name slug');
        if (category) {
            // Also get children
            const children = await Category.find({ parent: category._id }).sort('name');
            res.json({ ...category.toObject(), children });
        } else {
            res.status(404).json({ message: 'Category not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all descendant IDs (children + grandchildren)
// @route   Used internally for product filtering
const getDescendantIds = async (categoryId) => {
    const ids = [categoryId];
    const children = await Category.find({ parent: categoryId });
    for (const child of children) {
        const childIds = await getDescendantIds(child._id);
        ids.push(...childIds);
    }
    return ids;
};

// @desc    Create category (admin)
// @route   POST /api/categories
const createCategory = async (req, res) => {
    try {
        const { name, description, parent } = req.body;

        // Build slug with parent prefix for uniqueness
        let slugBase = name;
        let level = 0;

        if (parent) {
            const parentCat = await Category.findById(parent);
            if (!parentCat) {
                return res.status(400).json({ message: 'Parent category not found' });
            }
            level = parentCat.level + 1;
            slugBase = `${parentCat.slug}-${name}`;
        }

        const slug = slugify(slugBase, { lower: true, strict: true });

        const existing = await Category.findOne({ slug });
        if (existing) {
            return res.status(400).json({ message: 'Category already exists' });
        }

        const image = req.file ? `/uploads/${req.file.filename}` : '';
        const category = await Category.create({
            name, slug, description, image,
            parent: parent || null,
            level
        });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update category (admin)
// @route   PUT /api/categories/:id
const updateCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const { name, description } = req.body;
        if (name) {
            category.name = name;
            // Rebuild slug
            if (category.parent) {
                const parentCat = await Category.findById(category.parent);
                category.slug = slugify(`${parentCat ? parentCat.slug : ''}-${name}`, { lower: true, strict: true });
            } else {
                category.slug = slugify(name, { lower: true, strict: true });
            }
        }
        if (description !== undefined) category.description = description;
        if (req.file) category.image = `/uploads/${req.file.filename}`;

        const updated = await category.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete category + all children (admin)
// @route   DELETE /api/categories/:id
const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        // Get all descendant IDs to delete
        const idsToDelete = await getDescendantIds(category._id);
        await Category.deleteMany({ _id: { $in: idsToDelete } });

        res.json({ message: 'Category and children deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCategories,
    getCategoryBySlug,
    createCategory,
    updateCategory,
    deleteCategory,
    getDescendantIds,
};
