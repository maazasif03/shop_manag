const Order = require('../../models/Order');
const Customer = require('../../models/Customer');
const Product = require('../../models/Product');

/**
 * Dashboard Service - Aggregation queries for dashboard data
 * SAFELY reads from existing collections without modifying them
 */

/**
 * Get total revenue from completed orders
 */
const getTotalRevenue = async () => {
  try {
    const result = await Order.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    return result && result.length > 0 ? result[0].total : 0;
  } catch (error) {
    console.error('getTotalRevenue error:', error);
    return 0;
  }
};

/**
 * Get total orders count
 */
const getTotalOrders = async () => {
  try {
    return await Order.countDocuments();
  } catch (error) {
    console.error('getTotalOrders error:', error);
    return 0;
  }
};

/**
 * Get total customers count
 */
const getTotalCustomers = async () => {
  try {
    return await Customer.countDocuments();
  } catch (error) {
    console.error('getTotalCustomers error:', error);
    return 0;
  }
};

/**
 * Get low stock items count (stock < 10)
 */
const getLowStockItems = async () => {
  try {
    return await Product.countDocuments({ stock: { $lt: 10 } });
  } catch (error) {
    console.error('getLowStockItems error:', error);
    return 0;
  }
};

/**
 * Get revenue trend by month (last 6 months)
 * Only completed orders
 */
const getRevenueTrend = async () => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const result = await Order.aggregate([
      {
        $match: {
          status: 'completed',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$total' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format to readable month names
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return (result || []).map(item => ({
      month: monthNames[item._id.month - 1],
      revenue: item.revenue
    }));
  } catch (error) {
    console.error('getRevenueTrend error:', error);
    return [];
  }
};

/**
 * Get orders count by status
 */
const getOrdersByStatus = async () => {
  try {
    const result = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Initialize with 0 for all statuses
    const statusCounts = {
      completed: 0,
      pending: 0,
      processing: 0,
      cancelled: 0
    };

    (result || []).forEach(item => {
      if (item._id) {
        statusCounts[item._id] = item.count;
      }
    });

    return statusCounts;
  } catch (error) {
    console.error('getOrdersByStatus error:', error);
    return { completed: 0, pending: 0, processing: 0, cancelled: 0 };
  }
};

/**
 * Get top 5 selling products
 * Aggregates from order items
 */
const getTopProducts = async () => {
  try {
    const result = await Order.aggregate([
      // Only completed orders for accurate sales data
      { $match: { status: 'completed' } },
      // Unwind items array to get individual products
      { $unwind: '$items' },
      // Group by product details
      {
        $group: {
          _id: '$items.productId',
          productName: { $first: '$items.productName' },
          totalSold: { $sum: '$items.quantity' }
        }
      },
      // Sort by quantity sold descending
      { $sort: { totalSold: -1 } },
      // Limit to top 5
      { $limit: 5 },
      // Format output
      {
        $project: {
          _id: 0,
          productName: 1,
          totalSold: 1
        }
      }
    ]);

    return result || [];
  } catch (error) {
    console.error('getTopProducts error:', error);
    return [];
  }
};

/**
 * Get category distribution from products
 */
const getCategoryDistribution = async () => {
  try {
    const result = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      {
        $project: {
          _id: 0,
          category: '$_id',
          count: 1
        }
      }
    ]);

    return result || [];
  } catch (error) {
    console.error('getCategoryDistribution error:', error);
    return [];
  }
};

/**
 * Get complete dashboard overview
 * Combines all metrics in parallel for performance
 */
const getDashboardOverview = async () => {
  try {
    console.log('Starting dashboard data fetch...');
    
    // Run all queries in parallel
    const [
      totalRevenue,
      totalOrders,
      totalCustomers,
      lowStockItems,
      revenueTrend,
      ordersByStatus,
      topProducts,
      categoryDistribution
    ] = await Promise.all([
      getTotalRevenue().catch(e => { console.error('TotalRevenue error:', e); return 0; }),
      getTotalOrders().catch(e => { console.error('TotalOrders error:', e); return 0; }),
      getTotalCustomers().catch(e => { console.error('TotalCustomers error:', e); return 0; }),
      getLowStockItems().catch(e => { console.error('LowStockItems error:', e); return 0; }),
      getRevenueTrend().catch(e => { console.error('RevenueTrend error:', e); return []; }),
      getOrdersByStatus().catch(e => { console.error('OrdersByStatus error:', e); return { completed: 0, pending: 0, processing: 0, cancelled: 0 }; }),
      getTopProducts().catch(e => { console.error('TopProducts error:', e); return []; }),
      getCategoryDistribution().catch(e => { console.error('CategoryDistribution error:', e); return []; })
    ]);

    console.log('Dashboard data fetch completed successfully');

    return {
      totalRevenue,
      totalOrders,
      totalCustomers,
      lowStockItems,
      revenueTrend,
      ordersByStatus,
      topProducts,
      categoryDistribution
    };
  } catch (error) {
    console.error('Dashboard overview service error:', error);
    throw error;
  }
};

module.exports = {
  getDashboardOverview,
  getTotalRevenue,
  getTotalOrders,
  getTotalCustomers,
  getLowStockItems,
  getRevenueTrend,
  getOrdersByStatus,
  getTopProducts,
  getCategoryDistribution
};
