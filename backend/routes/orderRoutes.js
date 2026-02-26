const express = require('express');
const router = express.Router();
const {
    createOrder,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    getDashboardStats,
} = require('../controllers/orderController');
const { protect, optionalAuth, admin } = require('../middleware/authMiddleware');

router.post('/', optionalAuth, createOrder);
router.get('/dashboard/stats', protect, admin, getDashboardStats);
router.get('/', protect, admin, getAllOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', protect, admin, updateOrderStatus);

module.exports = router;
