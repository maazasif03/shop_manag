const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  getOrderStats
} = require('../controllers/orderController');

/**
 * Order Routes
 * All routes are protected and require authentication
 */

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', protect, createOrder);

// @route   GET /api/orders
// @desc    Get all orders (with search, filter, sort, pagination)
// @access  Private
router.get('/', protect, getOrders);

// @route   GET /api/orders/stats/overview
// @desc    Get order statistics
// @access  Private
router.get('/stats/overview', protect, getOrderStats);

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private
router.get('/:id', protect, getOrderById);

// @route   PUT /api/orders/:id
// @desc    Update order
// @access  Private
router.put('/:id', protect, updateOrder);

// @route   DELETE /api/orders/:id
// @desc    Delete order
// @access  Private
router.delete('/:id', protect, deleteOrder);

module.exports = router;
