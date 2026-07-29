const StockMovement = require('../models/StockMovement');
const Product = require('../models/Product');

// @desc    Create a new stock movement and update product stock
// @route   POST /api/stock-movements
// @access  Private
const createStockMovement = async (req, res) => {
  try {
    const { productId, movementType, quantity, reason } = req.body;

    // Validation
    if (!productId || !movementType || quantity === undefined || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Please provide productId, movementType, quantity, and reason'
      });
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive number'
      });
    }

    // Find the product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Calculate new stock quantity
    let newStock = product.stock;
    
    if (movementType === 'In') {
      newStock += qty;
    } else if (movementType === 'Out') {
      newStock -= qty;
      // Prevent negative stock
      if (newStock < 0) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Current stock: ${product.stock}, requested: ${qty}`
        });
      }
    } else if (movementType === 'Adjustment') {
      newStock = qty; // For adjustment, quantity becomes the new stock value
      if (newStock < 0) {
        return res.status(400).json({
          success: false,
          message: 'Stock quantity cannot be negative'
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid movement type. Must be In, Out, or Adjustment'
      });
    }

    // Create the stock movement record
    const stockMovement = await StockMovement.create({
      product: productId,
      movementType,
      quantity: qty,
      reason
    });

    // Update the product's stock
    product.stock = newStock;
    await product.save();

    // Populate the product info for the response
    const populatedMovement = await StockMovement.findById(stockMovement._id)
      .populate('product', 'name sku');

    res.status(201).json({
      success: true,
      data: populatedMovement,
      message: 'Stock movement created successfully'
    });

  } catch (error) {
    console.error('Stock movement creation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create stock movement'
    });
  }
};

// @desc    Get stock movement history with pagination and filters
// @route   GET /api/stock-movements
// @access  Private
const getStockMovements = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      movementType,
      productId,
      search,
      startDate,
      endDate
    } = req.query;

    // Build query
    const query = {};

    if (movementType) {
      query.movementType = movementType;
    }

    if (productId) {
      query.product = productId;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    // Execute query with pagination
    const movements = await StockMovement.find(query)
      .populate('product', 'name sku')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Get total count
    const total = await StockMovement.countDocuments(query);

    // If search term provided, filter the results
    let filteredMovements = movements;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredMovements = movements.filter(movement => {
        const productName = movement.product?.name?.toLowerCase() || '';
        const productSku = movement.product?.sku?.toLowerCase() || '';
        return productName.includes(searchLower) || productSku.includes(searchLower);
      });
    }

    res.status(200).json({
      success: true,
      data: filteredMovements,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: search ? filteredMovements.length : total,
        pages: Math.ceil((search ? filteredMovements.length : total) / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Get stock movements error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch stock movements'
    });
  }
};

// @desc    Get stock statistics for dashboard KPIs
// @route   GET /api/stock-movements/stats
// @access  Private
const getStockStats = async (req, res) => {
  try {
    // Get today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // 1. Total Stock (sum of all product stocks)
    const totalStockResult = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalStock: { $sum: '$stock' }
        }
      }
    ]);
    const totalStock = totalStockResult[0]?.totalStock || 0;

    // 2. Low Stock Items (products where stock <= reorderLevel)
    const lowStockItems = await Product.countDocuments({
      $expr: { $lte: ['$stock', '$reorderLevel'] }
    });

    // 3. Stock In Today
    const stockInTodayResult = await StockMovement.aggregate([
      {
        $match: {
          movementType: 'In',
          createdAt: { $gte: today, $lt: tomorrow }
        }
      },
      {
        $group: {
          _id: null,
          totalIn: { $sum: '$quantity' }
        }
      }
    ]);
    const stockInToday = stockInTodayResult[0]?.totalIn || 0;

    // 4. Stock Out Today
    const stockOutTodayResult = await StockMovement.aggregate([
      {
        $match: {
          movementType: 'Out',
          createdAt: { $gte: today, $lt: tomorrow }
        }
      },
      {
        $group: {
          _id: null,
          totalOut: { $sum: '$quantity' }
        }
      }
    ]);
    const stockOutToday = stockOutTodayResult[0]?.totalOut || 0;

    res.status(200).json({
      success: true,
      data: {
        totalStock,
        lowStockItems,
        stockInToday,
        stockOutToday
      }
    });

  } catch (error) {
    console.error('Get stock stats error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch stock statistics'
    });
  }
};

// @desc    Get a single stock movement by ID
// @route   GET /api/stock-movements/:id
// @access  Private
const getStockMovementById = async (req, res) => {
  try {
    const movement = await StockMovement.findById(req.params.id)
      .populate('product', 'name sku');

    if (!movement) {
      return res.status(404).json({
        success: false,
        message: 'Stock movement not found'
      });
    }

    res.status(200).json({
      success: true,
      data: movement
    });

  } catch (error) {
    console.error('Get stock movement error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch stock movement'
    });
  }
};

module.exports = {
  createStockMovement,
  getStockMovements,
  getStockStats,
  getStockMovementById
};
