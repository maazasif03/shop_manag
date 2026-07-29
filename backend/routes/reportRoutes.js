const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getSalesReport,
  getInventoryReport,
  getCustomerReport,
  getVendorReport,
  getSalesTrend,
  getOrdersByMonth,
  exportReport
} = require('../controllers/reportController');

/**
 * Report Routes
 * All routes are protected (require authentication)
 */

// Sales Report
router.get('/sales', protect, getSalesReport);

// Inventory Report
router.get('/inventory', protect, getInventoryReport);

// Customer Report
router.get('/customers', protect, getCustomerReport);

// Vendor Report
router.get('/vendors', protect, getVendorReport);

// Sales Trend (Line Chart)
router.get('/sales-trend', protect, getSalesTrend);

// Orders by Month (Bar Chart)
router.get('/orders-by-month', protect, getOrdersByMonth);

// Export Reports (CSV/JSON)
router.get('/export', protect, exportReport);

module.exports = router;
