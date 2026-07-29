const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const {
  validateAndEnrichItems,
  deductStockForOrder,
  restoreStockForCancelledOrder,
  getStockActionForStatusChange
} = require('../utils/orderStockHelper');

/**
 * Helper function to build search query
 * Supports searching by orderId and customerName
 */
const buildSearchQuery = (search) => {
  if (!search || search.trim() === '') {
    return {};
  }
  
  const searchRegex = new RegExp(search, 'i');
  return {
    $or: [
      { orderId: searchRegex },
      { customerName: searchRegex }
    ]
  };
};

/**
 * Helper function to build filter query
 * Supports filtering by status
 */
const buildFilterQuery = (status) => {
  if (!status || status === 'all') {
    return {};
  }
  return { status };
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { customerName, customerPhone, items, status, paymentMethod, notes } = req.body;

    // Validate required fields
    if (!customerName || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide customer name and at least one item'
      });
    }

    if (!customerPhone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide customer phone number'
      });
    }

    // ============================================
    // STEP 1: Validate items with REAL PRODUCTS
    // Look up products, check stock, calculate subtotals
    // ============================================
    const itemValidation = await validateAndEnrichItems(items);
    if (!itemValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: itemValidation.error
      });
    }

    const { enrichedItems, totalAmount } = itemValidation;

    // ============================================
    // STEP 2: Find or create customer (UNCHANGED)
    // ============================================
    let customer = null;
    let isNewCustomer = false;
    try {
      const result = await Customer.findOrCreateByPhone({
        name: customerName,
        phone: customerPhone
      });
      customer = result.customer;
      isNewCustomer = result.isNew;
    } catch (err) {
      console.error('Customer linking error:', err.message);
      // Continue creating order even if customer linking fails
    }

    // ============================================
    // STEP 3: Create order with enriched items
    // ============================================
    const orderStatus = status || 'processing';
    const order = await Order.create({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerId: customer ? customer._id : null,
      items: enrichedItems,
      total: totalAmount, // Calculated from real product prices
      status: orderStatus,
      paymentMethod: paymentMethod || 'cash',
      notes: notes || ''
    });

    // ============================================
    // STEP 4: DEDUCT STOCK using existing stock system
    // Only for non-cancelled orders
    // ============================================
    if (orderStatus !== 'cancelled') {
      const stockResult = await deductStockForOrder(enrichedItems, order.orderId);
      if (!stockResult.success) {
        // If stock deduction fails, delete order and return error
        await Order.deleteOne({ _id: order._id });
        return res.status(400).json({
          success: false,
          message: `Stock deduction failed: ${stockResult.error}`
        });
      }
    }

    res.status(201).json({
      success: true,
      message: isNewCustomer ? 'Order created and new customer added' : 'Order created successfully',
      data: order,
      customer: customer ? {
        customerId: customer.customerId,
        name: customer.name,
        phone: customer.phone
      } : null
    });
  } catch (error) {
    console.error('Create order error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during order creation',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all orders with search, filter, and sort
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    const { search, status, sortBy = 'createdAt', order = 'desc', page = 1, limit = 20 } = req.query;

    // Build query combining search and filter
    const searchQuery = buildSearchQuery(search);
    const filterQuery = buildFilterQuery(status);
    const query = { ...searchQuery, ...filterQuery };

    // Build sort options
    const sortOptions = {};
    if (sortBy === 'date' || sortBy === 'createdAt') {
      sortOptions.createdAt = order === 'asc' ? 1 : -1;
    } else if (sortBy === 'total') {
      sortOptions.total = order === 'asc' ? 1 : -1;
    } else if (sortBy === 'status') {
      sortOptions.status = order === 'asc' ? 1 : -1;
    } else {
      // Default: sort by createdAt desc (newest first)
      sortOptions.createdAt = -1;
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const orders = await Order.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    // Get total count for pagination
    const totalCount = await Order.countDocuments(query);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        pages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (error) {
    console.error('Get orders error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    // Try to find by orderId first (e.g., ORD-001), then by MongoDB _id
    let order = await Order.findOne({ orderId: id });
    
    if (!order && id.match(/^[0-9a-fA-F]{24}$/)) {
      // If not found and id looks like MongoDB ObjectId, try _id
      order = await Order.findById(id);
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Get order error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update order
// @route   PUT /api/orders/:id
// @access  Private
const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { customerName, customerPhone, items, status, paymentMethod, notes } = req.body;

    // Find order
    let order = await Order.findOne({ orderId: id });
    if (!order && id.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(id);
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Store old status for stock adjustment check
    const oldStatus = order.status;
    const newStatus = status || oldStatus;

    // ============================================
    // STEP 1: Handle item updates with real products (if provided)
    // ============================================
    if (items && Array.isArray(items) && items.length > 0) {
      // Validate and enrich with real product data
      const itemValidation = await validateAndEnrichItems(items);
      if (!itemValidation.isValid) {
        return res.status(400).json({
          success: false,
          message: itemValidation.error
        });
      }

      // If order is not cancelled, handle stock adjustment for item changes
      if (oldStatus !== 'cancelled' && newStatus !== 'cancelled') {
        // Calculate stock differences for existing products
        for (const oldItem of order.items) {
          const newItem = itemValidation.enrichedItems.find(
            (i) => i.productId.toString() === oldItem.productId.toString()
          );

          if (newItem) {
            const quantityDiff = newItem.quantity - oldItem.quantity;
            if (quantityDiff !== 0) {
              // Find product to check/update stock
              const product = await Product.findById(oldItem.productId);
              if (product) {
                if (quantityDiff > 0 && product.stock < quantityDiff) {
                  return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Additional needed: ${quantityDiff}`
                  });
                }
              }
            }
          }
        }

        // Apply stock adjustments for item changes
        for (const oldItem of order.items) {
          const newItem = itemValidation.enrichedItems.find(
            (i) => i.productId.toString() === oldItem.productId.toString()
          );

          if (newItem) {
            const quantityDiff = newItem.quantity - oldItem.quantity;
            if (quantityDiff !== 0) {
              const product = await Product.findById(oldItem.productId);
              if (product) {
                if (quantityDiff > 0) {
                  // Additional stock needed
                  await StockMovement.create({
                    product: oldItem.productId,
                    movementType: 'Out',
                    quantity: quantityDiff,
                    reason: `Order ${order.orderId} - Quantity increased`
                  });
                  product.stock -= quantityDiff;
                } else {
                  // Stock returned
                  await StockMovement.create({
                    product: oldItem.productId,
                    movementType: 'In',
                    quantity: Math.abs(quantityDiff),
                    reason: `Order ${order.orderId} - Quantity decreased`
                  });
                  product.stock += Math.abs(quantityDiff);
                }
                await product.save();
              }
            }
          } else {
            // Item removed - restore stock
            const product = await Product.findById(oldItem.productId);
            if (product) {
              await StockMovement.create({
                product: oldItem.productId,
                movementType: 'In',
                quantity: oldItem.quantity,
                reason: `Order ${order.orderId} - Item removed`
              });
              product.stock += oldItem.quantity;
              await product.save();
            }
          }
        }
      }

      order.items = itemValidation.enrichedItems;
      order.recalculateTotal();
    }

    // ============================================
    // STEP 2: Handle status change with stock adjustments
    // ============================================
    const stockAction = getStockActionForStatusChange(oldStatus, newStatus);

    if (stockAction === 'restore') {
      // Order cancelled - restore stock
      const restoreResult = await restoreStockForCancelledOrder(order.items, order.orderId);
      if (!restoreResult.success) {
        return res.status(400).json({
          success: false,
          message: `Failed to restore stock: ${restoreResult.error}`
        });
      }
    } else if (stockAction === 'deduct') {
      // Order uncancelled - deduct stock again
      const deductResult = await deductStockForOrder(order.items, order.orderId);
      if (!deductResult.success) {
        return res.status(400).json({
          success: false,
          message: `Failed to deduct stock: ${deductResult.error}. Order not uncancelled.`
        });
      }
    }

    // ============================================
    // STEP 3: Update other fields (UNCHANGED)
    // ============================================
    if (customerPhone !== undefined && customerPhone.trim() !== order.customerPhone) {
      try {
        const result = await Customer.findOrCreateByPhone({
          name: customerName || order.customerName,
          phone: customerPhone
        });
        order.customerId = result.customer._id;
      } catch (err) {
        console.error('Customer linking error on update:', err.message);
      }
    }

    if (customerName !== undefined) order.customerName = customerName.trim();
    if (customerPhone !== undefined) order.customerPhone = customerPhone.trim();
    if (status !== undefined) order.status = status;
    if (paymentMethod !== undefined) order.paymentMethod = paymentMethod;
    if (notes !== undefined) order.notes = notes;

    // Save updated order
    const updatedOrder = await order.save();

    res.json({
      success: true,
      message: 'Order updated successfully',
      data: updatedOrder
    });
  } catch (error) {
    console.error('Update order error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during order update',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private
const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    // Find order
    let order = await Order.findOne({ orderId: id });
    if (!order && id.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(id);
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // ============================================
    // RESTORE STOCK if deleting non-cancelled order
    // ============================================
    if (order.status !== 'cancelled') {
      const restoreResult = await restoreStockForCancelledOrder(order.items, order.orderId);
      if (!restoreResult.success) {
        console.warn(`Failed to restore stock on delete: ${restoreResult.error}`);
        // Continue with delete even if stock restore fails (log warning)
      }
    }

    // Delete order
    await Order.deleteOne({ _id: order._id });

    res.json({
      success: true,
      message: 'Order deleted successfully',
      data: { orderId: order.orderId }
    });
  } catch (error) {
    console.error('Delete order error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during order deletion',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get order statistics
// @route   GET /api/orders/stats/overview
// @access  Private
const getOrderStats = async (req, res) => {
  try {
    // Count by status
    const statusCounts = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          total: { $sum: '$total' }
        }
      }
    ]);

    // Total revenue
    const revenueStats = await Order.aggregate([
      {
        $match: { status: { $ne: 'cancelled' } }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          orderCount: { $sum: 1 }
        }
      }
    ]);

    // Recent orders count (last 7 days)
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);

    const recentOrders = await Order.countDocuments({
      createdAt: { $gte: lastWeek }
    });

    res.json({
      success: true,
      data: {
        statusCounts: statusCounts.reduce((acc, curr) => {
          acc[curr._id] = { count: curr.count, total: curr.total };
          return acc;
        }, {}),
        totalRevenue: revenueStats[0]?.totalRevenue || 0,
        totalOrders: revenueStats[0]?.orderCount || 0,
        recentOrders
      }
    });
  } catch (error) {
    console.error('Get order stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  getOrderStats
};
