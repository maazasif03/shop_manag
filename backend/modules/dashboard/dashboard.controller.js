const dashboardService = require('./dashboard.service');

/**
 * Dashboard Controller
 * Handles HTTP requests for dashboard data
 * SAFELY delegates to service layer
 */

// @desc    Get complete dashboard overview
// @route   GET /api/dashboard/overview
// @access  Private
const getDashboardOverview = async (req, res) => {
  try {
    console.log('Dashboard overview requested by user:', req.user?._id);
    const data = await dashboardService.getDashboardOverview();
    console.log('Dashboard data fetched successfully');

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard data',
      error: error.message
    });
  }
};

// @desc    Get KPI cards data only
// @route   GET /api/dashboard/kpi
// @access  Private
const getKPIs = async (req, res) => {
  try {
    const [totalRevenue, totalOrders, totalCustomers, lowStockItems] = await Promise.all([
      dashboardService.getTotalRevenue(),
      dashboardService.getTotalOrders(),
      dashboardService.getTotalCustomers(),
      dashboardService.getLowStockItems()
    ]);

    res.json({
      success: true,
      data: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        lowStockItems
      }
    });
  } catch (error) {
    console.error('Dashboard KPI error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching KPI data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get revenue trend (monthly)
// @route   GET /api/dashboard/revenue-trend
// @access  Private
const getRevenueTrend = async (req, res) => {
  try {
    const data = await dashboardService.getRevenueTrend();

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Revenue trend error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching revenue trend',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get orders by status
// @route   GET /api/dashboard/orders-by-status
// @access  Private
const getOrdersByStatus = async (req, res) => {
  try {
    const data = await dashboardService.getOrdersByStatus();

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Orders by status error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders by status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get top selling products
// @route   GET /api/dashboard/top-products
// @access  Private
const getTopProducts = async (req, res) => {
  try {
    const data = await dashboardService.getTopProducts();

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Top products error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching top products',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get category distribution
// @route   GET /api/dashboard/category-distribution
// @access  Private
const getCategoryDistribution = async (req, res) => {
  try {
    const data = await dashboardService.getCategoryDistribution();

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Category distribution error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching category distribution',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getDashboardOverview,
  getKPIs,
  getRevenueTrend,
  getOrdersByStatus,
  getTopProducts,
  getCategoryDistribution
};
