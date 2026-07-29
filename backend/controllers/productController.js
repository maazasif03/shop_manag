const Product = require('../models/Product');

/**
 * Helper function to build search query
 * Supports searching by name, SKU, and category
 */
const buildSearchQuery = (search) => {
  if (!search || search.trim() === '') {
    return {};
  }
  
  const searchRegex = new RegExp(search, 'i');
  return {
    $or: [
      { name: searchRegex },
      { sku: searchRegex },
      { category: searchRegex }
    ]
  };
};

/**
 * Helper function to calculate dynamic status
 * Returns status based on stock vs reorderLevel
 */
const calculateStatus = (stock, reorderLevel) => {
  if (stock === 0) {
    return 'out_of_stock';
  } else if (stock <= reorderLevel) {
    return 'low_stock';
  } else {
    return 'in_stock';
  }
};

/**
 * Helper function to add status to product object
 */
const addStatusToProduct = (product) => {
  const productObj = product.toObject ? product.toObject() : product;
  productObj.status = calculateStatus(productObj.stock, productObj.reorderLevel);
  return productObj;
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private
const createProduct = async (req, res) => {
  try {
    const { name, sku, category, supplier, price, stock, reorderLevel, description } = req.body;

    // Validate required fields
    if (!name || !sku || !category || !supplier) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, SKU, category, and supplier'
      });
    }

    // Check if SKU already exists
    const skuExists = await Product.findOne({ sku: sku.toUpperCase() });
    if (skuExists) {
      return res.status(400).json({
        success: false,
        message: 'Product with this SKU already exists'
      });
    }

    // Create product
    const product = await Product.create({
      name: name.trim(),
      sku: sku.toUpperCase().trim(),
      category: category.toLowerCase().trim(),
      supplier: supplier.trim(),
      price: parseFloat(price) || 0,
      stock: parseInt(stock) || 0,
      reorderLevel: parseInt(reorderLevel) || 0,
      description: description ? description.trim() : ''
    });

    // Add status to response
    const productWithStatus = addStatusToProduct(product);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: productWithStatus
    });
  } catch (error) {
    console.error('Create product error:', error.message);
    
    // Handle duplicate key error (SKU uniqueness)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'SKU already exists. Please use a unique SKU.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during product creation',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all products with search, filter, and sorting
// @route   GET /api/products
// @access  Private
const getProducts = async (req, res) => {
  try {
    const { search, category, supplier, status, sortBy = 'createdAt', order = 'desc', page = 1, limit = 20 } = req.query;

    // Build query
    let query = buildSearchQuery(search);
    
    // Add category filter
    if (category && category !== 'all') {
      query.category = category.toLowerCase();
    }
    
    // Add supplier filter
    if (supplier) {
      query.supplier = new RegExp(supplier, 'i');
    }

    // Build sort options
    const sortOptions = {};
    if (sortBy === 'name') {
      sortOptions.name = order === 'asc' ? 1 : -1;
    } else if (sortBy === 'price') {
      sortOptions.price = order === 'asc' ? 1 : -1;
    } else if (sortBy === 'stock') {
      sortOptions.stock = order === 'asc' ? 1 : -1;
    } else if (sortBy === 'sku') {
      sortOptions.sku = order === 'asc' ? 1 : -1;
    } else {
      sortOptions.createdAt = -1;
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const products = await Product.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    // Add dynamic status to each product
    const productsWithStatus = products.map(addStatusToProduct);

    // Filter by status if specified (after calculating status)
    let filteredProducts = productsWithStatus;
    if (status && status !== 'all') {
      filteredProducts = productsWithStatus.filter(p => p.status === status);
    }

    // Get total count for pagination
    const totalCount = await Product.countDocuments(query);

    res.json({
      success: true,
      data: filteredProducts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        pages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (error) {
    console.error('Get products error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single product by ID or SKU
// @route   GET /api/products/:id
// @access  Private
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    // Try to find by _id first, then by SKU
    let product = await Product.findById(id);
    
    if (!product) {
      // Try finding by SKU (case-insensitive)
      product = await Product.findOne({ sku: id.toUpperCase() });
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Add status to response
    const productWithStatus = addStatusToProduct(product);

    res.json({
      success: true,
      data: productWithStatus
    });
  } catch (error) {
    console.error('Get product error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sku, category, supplier, price, stock, reorderLevel, description } = req.body;

    // Find product
    let product = await Product.findById(id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if new SKU already exists (and belongs to different product)
    if (sku && sku.toUpperCase() !== product.sku) {
      const skuExists = await Product.findOne({ sku: sku.toUpperCase() });
      if (skuExists) {
        return res.status(400).json({
          success: false,
          message: 'SKU already exists. Please use a unique SKU.'
        });
      }
    }

    // Update fields if provided
    if (name !== undefined) product.name = name.trim();
    if (sku !== undefined) product.sku = sku.toUpperCase().trim();
    if (category !== undefined) product.category = category.toLowerCase().trim();
    if (supplier !== undefined) product.supplier = supplier.trim();
    if (price !== undefined) product.price = parseFloat(price) || 0;
    if (stock !== undefined) product.stock = parseInt(stock) || 0;
    if (reorderLevel !== undefined) product.reorderLevel = parseInt(reorderLevel) || 0;
    if (description !== undefined) product.description = description ? description.trim() : '';

    // Save updated product
    const updatedProduct = await product.save();

    // Add status to response
    const productWithStatus = addStatusToProduct(updatedProduct);

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: productWithStatus
    });
  } catch (error) {
    console.error('Update product error:', error.message);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'SKU already exists. Please use a unique SKU.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during product update',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Find product
    const product = await Product.findById(id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Delete product
    await Product.deleteOne({ _id: product._id });

    res.json({
      success: true,
      message: 'Product deleted successfully',
      data: { 
        productId: product._id,
        name: product.name,
        sku: product.sku
      }
    });
  } catch (error) {
    console.error('Delete product error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during product deletion',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get low stock products
// @route   GET /api/products/alerts/low-stock
// @access  Private
const getLowStockProducts = async (req, res) => {
  try {
    // Find products where stock <= reorderLevel
    const products = await Product.find({
      $expr: { $lte: ['$stock', '$reorderLevel'] }
    }).sort({ stock: 1 });

    // Add status to each product
    const productsWithStatus = products.map(addStatusToProduct);

    res.json({
      success: true,
      count: productsWithStatus.length,
      data: productsWithStatus
    });
  } catch (error) {
    console.error('Get low stock products error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching low stock products',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get product statistics
// @route   GET /api/products/stats/overview
// @access  Private
const getProductStats = async (req, res) => {
  try {
    const stats = await Product.getStockStats();

    // Get category distribution
    const categoryStats = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          avgPrice: { $avg: '$price' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        ...stats,
        categories: categoryStats
      }
    });
  } catch (error) {
    console.error('Get product stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getProductStats
};
