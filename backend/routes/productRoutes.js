const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getProductStats
} = require('../controllers/productController');

/**
 * Product Routes
 * All routes are protected and require authentication
 */

// @route   POST /api/products
// @desc    Create new product
// @access  Private
router.post('/', protect, createProduct);

// @route   GET /api/products
// @desc    Get all products (with search, filter, sort, pagination)
// @access  Private
router.get('/', protect, getProducts);

// @route   GET /api/products/stats/overview
// @desc    Get product statistics
// @access  Private
router.get('/stats/overview', protect, getProductStats);

// @route   GET /api/products/alerts/low-stock
// @desc    Get low stock products alert
// @access  Private
router.get('/alerts/low-stock', protect, getLowStockProducts);

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Private
router.get('/:id', protect, getProductById);

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private
router.put('/:id', protect, updateProduct);

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private
router.delete('/:id', protect, deleteProduct);

module.exports = router;
