const Customer = require('../models/Customer');
const Order = require('../models/Order');

/**
 * Helper function to generate customer statistics from Orders
 * This aggregates data dynamically - no stored statistics
 */
const generateCustomerStats = async (phone) => {
  if (!phone) return null;

  // Normalize phone for matching
  const normalizedPhone = phone.replace(/[\s\-]/g, '');

  // Aggregate order data for this customer
  const stats = await Order.aggregate([
    {
      $match: {
        $or: [
          { customerPhone: normalizedPhone },
          { customerPhone: phone }
        ]
      }
    },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalSpent: {
          $sum: {
            $cond: [{ $eq: ['$status', 'completed'] }, '$total', 0]
          }
        },
        pendingOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        processingOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'processing'] }, 1, 0] }
        },
        completedOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        cancelledOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        }
      }
    }
  ]);

  if (stats.length === 0) {
    return {
      totalOrders: 0,
      totalSpent: 0,
      pendingOrders: 0,
      processingOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0
    };
  }

  return stats[0];
};

/**
 * Helper to build customer response with dynamic stats
 */
const buildCustomerResponse = async (customer) => {
  const stats = await generateCustomerStats(customer.phone);

  /**
   * Determine customer status based on order counts using priority:
   * 1. IF pendingOrders > 0 → "Pending"
   * 2. ELSE IF processingOrders > 0 → "Processing"
   * 3. ELSE IF completedOrders > 0 → "Completed"
   * 4. ELSE → "No Orders"
   *
   * Note: Cancelled orders don't affect status priority
   */
  let status = 'no orders';
  if (stats.pendingOrders > 0) {
    status = 'pending';
  } else if (stats.processingOrders > 0) {
    status = 'processing';
  } else if (stats.completedOrders > 0) {
    status = 'completed';
  }

  return {
    id: customer.customerId,
    _id: customer._id,
    name: customer.name,
    phone: customer.phone,
    email: customer.email,
    address: customer.address,
    status,
    totalOrders: stats.totalOrders,
    totalSpent: stats.totalSpent,
    pendingOrders: stats.pendingOrders,
    processingOrders: stats.processingOrders,
    completedOrders: stats.completedOrders,
    cancelledOrders: stats.cancelledOrders,
    joinedDate: customer.createdAt
  };
};

// @desc    Get all customers with dynamic statistics
// @route   GET /api/customers
// @access  Private
const getCustomers = async (req, res) => {
  try {
    const { search, sortBy = 'createdAt', order = 'desc', page = 1, limit = 20 } = req.query;

    // Build query
    let query = {};
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { phone: searchRegex },
        { email: searchRegex }
      ];
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Get customers
    const customers = await Customer.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Get total count
    const total = await Customer.countDocuments(query);

    // Build response with dynamic stats for each customer
    const customersWithStats = await Promise.all(
      customers.map(customer => buildCustomerResponse(customer))
    );

    // Sort by dynamic fields if needed
    if (sortBy === 'totalSpent') {
      customersWithStats.sort((a, b) => {
        return order === 'asc' ? a.totalSpent - b.totalSpent : b.totalSpent - a.totalSpent;
      });
    } else if (sortBy === 'totalOrders') {
      customersWithStats.sort((a, b) => {
        return order === 'asc' ? a.totalOrders - b.totalOrders : b.totalOrders - a.totalOrders;
      });
    }

    res.json({
      success: true,
      data: customersWithStats,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get customers error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching customers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single customer by ID with their orders
// @route   GET /api/customers/:id
// @access  Private
const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find by customerId or _id
    let customer = await Customer.findOne({ customerId: id });
    if (!customer && id.match(/^[0-9a-fA-F]{24}$/)) {
      customer = await Customer.findById(id);
    }

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Get customer stats
    const customerData = await buildCustomerResponse(customer);

    // Get customer's orders
    const normalizedPhone = customer.phone.replace(/[\s\-]/g, '');
    console.log('Fetching orders for customer phone:', customer.phone, 'normalized:', normalizedPhone);
    const orders = await Order.find({
      $or: [
        { customerPhone: normalizedPhone },
        { customerPhone: customer.phone }
      ]
    }).sort({ createdAt: -1 });
    console.log('Found orders:', orders.length, 'Orders:', orders.map(o => ({ id: o.orderId, status: o.status, phone: o.customerPhone })));

    res.json({
      success: true,
      data: {
        ...customerData,
        orders
      }
    });
  } catch (error) {
    console.error('Get customer error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching customer',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update customer details
// @route   PUT /api/customers/:id
// @access  Private
const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address } = req.body;

    // Find customer
    let customer = await Customer.findOne({ customerId: id });
    if (!customer && id.match(/^[0-9a-fA-F]{24}$/)) {
      customer = await Customer.findById(id);
    }

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Update fields if provided
    if (name !== undefined) customer.name = name.trim();
    if (email !== undefined) customer.email = email || null;
    if (address !== undefined) customer.address = address || '';

    await customer.save();

    res.json({
      success: true,
      message: 'Customer updated successfully',
      data: customer
    });
  } catch (error) {
    console.error('Update customer error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during customer update',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete customer (soft delete - keep orders intact)
// @route   DELETE /api/customers/:id
// @access  Private
const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    // Find customer
    let customer = await Customer.findOne({ customerId: id });
    if (!customer && id.match(/^[0-9a-fA-F]{24}$/)) {
      customer = await Customer.findById(id);
    }

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Delete customer (orders remain with customerPhone for history)
    await Customer.deleteOne({ _id: customer._id });

    res.json({
      success: true,
      message: 'Customer deleted successfully',
      data: { customerId: customer.customerId }
    });
  } catch (error) {
    console.error('Delete customer error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during customer deletion',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get customer statistics overview
// @route   GET /api/customers/stats/overview
// @access  Private
const getCustomerStats = async (req, res) => {
  try {
    // Total customers
    const totalCustomers = await Customer.countDocuments();

    // New customers this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const newThisMonth = await Customer.countDocuments({
      createdAt: { $gte: startOfMonth }
    });

    // Top customers by spending (aggregate from orders)
    const topCustomers = await Order.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: '$customerPhone',
          totalSpent: { $sum: '$total' },
          totalOrders: { $sum: 1 },
          customerName: { $first: '$customerName' }
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      data: {
        totalCustomers,
        newThisMonth,
        topCustomers
      }
    });
  } catch (error) {
    console.error('Get customer stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching customer statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerStats
};
