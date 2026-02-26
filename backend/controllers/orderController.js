const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create new order
// @route   POST /api/orders
const createOrder = async (req, res) => {
    try {
        const { customerName, customerEmail, customerPhone, shippingAddress, orderItems, paymentMethod, notes } = req.body;

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        // Calculate total
        let totalPrice = 0;
        for (const item of orderItems) {
            totalPrice += item.price * item.quantity;
        }

        // Shipping: free over 5000 LKR, otherwise 350 LKR
        const shippingPrice = totalPrice > 5000 ? 0 : 350;

        const order = await Order.create({
            user: req.user ? req.user._id : null,
            customerName,
            customerEmail,
            customerPhone,
            shippingAddress,
            orderItems,
            totalPrice: totalPrice + shippingPrice,
            shippingPrice,
            paymentMethod: paymentMethod || 'cod',
            notes,
        });

        // Update stock
        for (const item of orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.quantity },
            });
        }

        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all orders (admin)
// @route   GET /api/orders
const getAllOrders = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        let query = {};
        if (req.query.status) {
            query.status = req.query.status;
        }

        const total = await Order.countDocuments(query);
        const orders = await Order.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            orders,
            page,
            pages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update order status (admin)
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.status = req.body.status || order.status;

        if (req.body.status === 'delivered') {
            order.deliveredAt = new Date();
            order.isPaid = true;
            order.paidAt = new Date();
        }

        if (req.body.isPaid !== undefined) {
            order.isPaid = req.body.isPaid;
            if (req.body.isPaid) order.paidAt = new Date();
        }

        const updated = await order.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get dashboard stats (admin)
// @route   GET /api/orders/dashboard/stats
const getDashboardStats = async (req, res) => {
    try {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        // Today's income
        const todayOrders = await Order.find({
            createdAt: { $gte: todayStart },
            status: { $ne: 'cancelled' },
        });
        const todayIncome = todayOrders.reduce((sum, o) => sum + o.totalPrice, 0);

        // Monthly income
        const monthOrders = await Order.find({
            createdAt: { $gte: monthStart },
            status: { $ne: 'cancelled' },
        });
        const monthlyIncome = monthOrders.reduce((sum, o) => sum + o.totalPrice, 0);

        // Total sales (all time)
        const allOrders = await Order.find({ status: { $ne: 'cancelled' } });
        const totalSales = allOrders.reduce((sum, o) => sum + o.totalPrice, 0);
        const totalOrders = allOrders.length;

        // Pending orders count
        const pendingOrders = await Order.countDocuments({ status: 'pending' });

        // Recent orders (last 10)
        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(10);

        // Daily sales for last 7 days
        const dailySales = [];
        for (let i = 6; i >= 0; i--) {
            const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
            const dayOrders = await Order.find({
                createdAt: { $gte: dayStart, $lt: dayEnd },
                status: { $ne: 'cancelled' },
            });
            dailySales.push({
                date: dayStart.toISOString().split('T')[0],
                sales: dayOrders.reduce((sum, o) => sum + o.totalPrice, 0),
                orders: dayOrders.length,
            });
        }

        res.json({
            todayIncome,
            monthlyIncome,
            totalSales,
            totalOrders,
            pendingOrders,
            recentOrders,
            dailySales,
            todayOrderCount: todayOrders.length,
            monthOrderCount: monthOrders.length,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createOrder,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    getDashboardStats,
};
