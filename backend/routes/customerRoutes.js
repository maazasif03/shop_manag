const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerStats
} = require('../controllers/customerController');

// All routes are protected
router.use(protect);

// @route   GET /api/customers
// @desc    Get all customers with dynamic statistics
router.get('/', getCustomers);

// @route   GET /api/customers/stats/overview
// @desc    Get customer statistics
router.get('/stats/overview', getCustomerStats);

// @route   GET /api/customers/:id
// @desc    Get single customer with orders
router.get('/:id', getCustomerById);

// @route   PUT /api/customers/:id
// @desc    Update customer
router.put('/:id', updateCustomer);

// @route   DELETE /api/customers/:id
// @desc    Delete customer
router.delete('/:id', deleteCustomer);

module.exports = router;
