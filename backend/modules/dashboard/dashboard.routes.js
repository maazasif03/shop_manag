const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth');
const dashboardController = require('./dashboard.controller');

/**
 * Dashboard Routes
 * All routes are protected (require authentication)
 */

// Test endpoint
router.get('/test', protect, (req, res) => {
  console.log('Dashboard test endpoint hit');
  res.json({ success: true, message: 'Dashboard routes working' });
});

// Main overview endpoint - returns all dashboard data
router.get('/overview', protect, dashboardController.getDashboardOverview);

// Individual endpoints for specific widgets (optional)
router.get('/kpi', protect, dashboardController.getKPIs);
router.get('/revenue-trend', protect, dashboardController.getRevenueTrend);
router.get('/orders-by-status', protect, dashboardController.getOrdersByStatus);
router.get('/top-products', protect, dashboardController.getTopProducts);
router.get('/category-distribution', protect, dashboardController.getCategoryDistribution);

module.exports = router;
