const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Vendor = require('../models/Vendor');
const { createObjectCsvStringifier } = require('csv-writer');

/**
 * Report Controller
 * Generates real-time reports from database aggregations
 */

// Helper: Get date range filter
const getDateRange = (range) => {
  const now = new Date();
  let startDate = new Date(0); // All time by default

  switch (range) {
    case '7days':
      startDate = new Date(now.setDate(now.getDate() - 7));
      break;
    case '30days':
      startDate = new Date(now.setDate(now.getDate() - 30));
      break;
    case '90days':
      startDate = new Date(now.setDate(now.getDate() - 90));
      break;
    case 'thisMonth':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'lastMonth':
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      break;
    case 'thisYear':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(0);
  }

  return { $gte: startDate };
};

// @desc    Get Sales Report
// @route   GET /api/reports/sales
// @access  Private
const getSalesReport = async (req, res) => {
  try {
    const { range = 'all' } = req.query;
    const dateFilter = getDateRange(range);

    // Overall stats
    const stats = await Order.aggregate([
      { $match: { createdAt: dateFilter, status: 'completed' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          totalOrders: { $sum: 1 },
          averageOrderValue: { $avg: '$total' }
        }
      }
    ]);

    // Revenue by date for chart
    const revenueByDate = await Order.aggregate([
      { $match: { createdAt: dateFilter, status: 'completed' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: '$_id',
          revenue: 1,
          orders: 1,
          _id: 0
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalRevenue: stats[0]?.totalRevenue || 0,
        totalOrders: stats[0]?.totalOrders || 0,
        averageOrderValue: Math.round(stats[0]?.averageOrderValue || 0),
        revenueByDate
      }
    });
  } catch (error) {
    console.error('Sales report error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while generating sales report'
    });
  }
};

// @desc    Get Inventory Report
// @route   GET /api/reports/inventory
// @access  Private
const getInventoryReport = async (req, res) => {
  try {
    // Overall product stats
    const totalProducts = await Product.countDocuments();
    const lowStockProducts = await Product.countDocuments({ stock: { $lt: 10, $gt: 0 } });
    const outOfStockProducts = await Product.countDocuments({ stock: 0 });

    // Stock summary
    const stockSummary = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalStockValue: { $sum: { $multiply: ['$stock', '$price'] } },
          totalStockQuantity: { $sum: '$stock' },
          averageStock: { $avg: '$stock' }
        }
      }
    ]);

    // Low stock details
    const lowStockDetails = await Product.find({ stock: { $lt: 10 } })
      .select('name stock price reorderLevel')
      .sort({ stock: 1 })
      .limit(20);

    // Category breakdown
    const categoryBreakdown = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalStock: { $sum: '$stock' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        lowStockProducts,
        outOfStockProducts,
        totalStockValue: stockSummary[0]?.totalStockValue || 0,
        totalStockQuantity: stockSummary[0]?.totalStockQuantity || 0,
        averageStock: Math.round(stockSummary[0]?.averageStock || 0),
        lowStockDetails,
        categoryBreakdown: categoryBreakdown.map(c => ({
          category: c._id,
          count: c.count,
          totalStock: c.totalStock
        }))
      }
    });
  } catch (error) {
    console.error('Inventory report error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while generating inventory report'
    });
  }
};

// @desc    Get Customer Report
// @route   GET /api/reports/customers
// @access  Private
const getCustomerReport = async (req, res) => {
  try {
    const { range = 'all' } = req.query;
    const dateFilter = getDateRange(range);

    const totalCustomers = await Customer.countDocuments();

    // Top customers by spending
    const topCustomers = await Order.aggregate([
      { $match: { createdAt: dateFilter, status: 'completed' } },
      {
        $group: {
          _id: '$customerId',
          customerName: { $first: '$customerName' },
          customerPhone: { $first: '$customerPhone' },
          totalSpent: { $sum: '$total' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      {
        $project: {
          customerId: '$_id',
          customerName: 1,
          customerPhone: 1,
          totalSpent: 1,
          orderCount: 1,
          averageOrderValue: { $divide: ['$totalSpent', '$orderCount'] },
          _id: 0
        }
      }
    ]);

    // Customer order frequency distribution
    const orderFrequency = await Order.aggregate([
      { $match: { createdAt: dateFilter } },
      {
        $group: {
          _id: '$customerId',
          orderCount: { $sum: 1 }
        }
      },
      {
        $bucket: {
          groupBy: '$orderCount',
          boundaries: [1, 2, 5, 10, 20, 100],
          default: '20+',
          output: {
            count: { $sum: 1 }
          }
        }
      }
    ]);

    // New vs Returning customers
    const customerRetention = await Order.aggregate([
      { $match: { createdAt: dateFilter } },
      {
        $group: {
          _id: '$customerId',
          firstOrder: { $min: '$createdAt' },
          lastOrder: { $max: '$createdAt' },
          orderCount: { $sum: 1 }
        }
      },
      {
        $project: {
          isReturning: { $gt: ['$orderCount', 1] }
        }
      },
      {
        $group: {
          _id: '$isReturning',
          count: { $sum: 1 }
        }
      }
    ]);

    const returningCustomers = customerRetention.find(c => c._id === true)?.count || 0;
    const newCustomers = customerRetention.find(c => c._id === false)?.count || 0;

    res.json({
      success: true,
      data: {
        totalCustomers,
        topCustomers,
        orderFrequency,
        customerRetention: {
          new: newCustomers,
          returning: returningCustomers
        }
      }
    });
  } catch (error) {
    console.error('Customer report error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while generating customer report'
    });
  }
};

// @desc    Get Vendor Report
// @route   GET /api/reports/vendors
// @access  Private
const getVendorReport = async (req, res) => {
  try {
    const totalVendors = await Vendor.countDocuments();

    // Vendor performance based on product sales (group by supplier name)
    const vendorPerformance = await Order.aggregate([
      { $match: { status: 'completed' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $group: {
          _id: '$product.supplier',
          supplierName: { $first: '$product.supplier' },
          totalSales: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
          unitsSold: { $sum: '$items.quantity' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { totalSales: -1 } },
      { $limit: 10 },
      {
        $project: {
          supplierName: '$_id',
          totalSales: 1,
          unitsSold: 1,
          orderCount: 1,
          _id: 0
        }
      }
    ]);

    // Products per supplier
    const productsPerSupplier = await Product.aggregate([
      {
        $group: {
          _id: '$supplier',
          productCount: { $sum: 1 },
          totalStockValue: { $sum: { $multiply: ['$stock', '$price'] } }
        }
      },
      { $sort: { productCount: -1 } },
      {
        $project: {
          supplierName: '$_id',
          productCount: 1,
          totalStockValue: 1,
          _id: 0
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalVendors,
        topVendors: vendorPerformance,
        vendorInventory: productsPerSupplier
      }
    });
  } catch (error) {
    console.error('Vendor report error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while generating vendor report'
    });
  }
};

// @desc    Get Sales Trend (for line chart)
// @route   GET /api/reports/sales-trend
// @access  Private
const getSalesTrend = async (req, res) => {
  try {
    const { range = '6months' } = req.query;
    const dateFilter = getDateRange(range);

    const salesTrend = await Order.aggregate([
      { $match: { createdAt: dateFilter, status: 'completed' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          month: {
            $let: {
              vars: {
                months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
              },
              in: { $arrayElemAt: ['$$months', { $subtract: ['$_id.month', 1] }] }
            }
          },
          revenue: 1,
          orders: 1,
          _id: 0
        }
      }
    ]);

    res.json({
      success: true,
      data: salesTrend
    });
  } catch (error) {
    console.error('Sales trend error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while generating sales trend'
    });
  }
};

// @desc    Get Orders by Month (for bar chart)
// @route   GET /api/reports/orders-by-month
// @access  Private
const getOrdersByMonth = async (req, res) => {
  try {
    const { range = '6months' } = req.query;
    const dateFilter = getDateRange(range);

    const ordersByMonth = await Order.aggregate([
      { $match: { createdAt: dateFilter } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          orders: { $sum: 1 },
          revenue: { $sum: '$total' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          month: {
            $let: {
              vars: {
                months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
              },
              in: { $arrayElemAt: ['$$months', { $subtract: ['$_id.month', 1] }] }
            }
          },
          orders: 1,
          revenue: 1,
          _id: 0
        }
      }
    ]);

    res.json({
      success: true,
      data: ordersByMonth
    });
  } catch (error) {
    console.error('Orders by month error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while generating orders by month'
    });
  }
};

// @desc    Export report data
// @route   GET /api/reports/export
// @access  Private
const exportReport = async (req, res) => {
  try {
    const { type = 'sales', format = 'json', range = 'all' } = req.query;

    let data = [];
    let headers = [];

    // Fetch data based on type
    switch (type) {
      case 'sales':
        data = await Order.find({ status: 'completed' })
          .select('orderId customerName total status createdAt')
          .sort({ createdAt: -1 })
          .lean();
        headers = [
          { id: 'orderId', title: 'Order ID' },
          { id: 'customerName', title: 'Customer' },
          { id: 'total', title: 'Total' },
          { id: 'status', title: 'Status' },
          { id: 'createdAt', title: 'Date' }
        ];
        break;

      case 'inventory':
        data = await Product.find()
          .select('name category stock price reorderLevel')
          .sort({ stock: 1 })
          .lean();
        headers = [
          { id: 'name', title: 'Product Name' },
          { id: 'category', title: 'Category' },
          { id: 'stock', title: 'Stock' },
          { id: 'price', title: 'Price' },
          { id: 'reorderLevel', title: 'Reorder Level' }
        ];
        break;

      case 'customers':
        data = await Customer.find()
          .select('name email phone createdAt')
          .sort({ createdAt: -1 })
          .lean();
        headers = [
          { id: 'name', title: 'Name' },
          { id: 'email', title: 'Email' },
          { id: 'phone', title: 'Phone' },
          { id: 'createdAt', title: 'Joined Date' }
        ];
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid report type'
        });
    }

    if (format === 'csv') {
      const csvStringifier = createObjectCsvStringifier({
        header: headers
      });

      const csv = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(data);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${type}-report.csv`);
      res.send(csv);
    } else {
      res.json({
        success: true,
        data
      });
    }
  } catch (error) {
    console.error('Export error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while exporting report'
    });
  }
};

module.exports = {
  getSalesReport,
  getInventoryReport,
  getCustomerReport,
  getVendorReport,
  getSalesTrend,
  getOrdersByMonth,
  exportReport
};
