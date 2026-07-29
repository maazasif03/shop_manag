const Vendor = require('../models/Vendor');

// Helper function to generate next vendor ID
const generateVendorId = async () => {
  const lastVendor = await Vendor.findOne().sort({ createdAt: -1 });
  if (!lastVendor) {
    return 'V001';
  }
  const lastNumber = parseInt(lastVendor.vendorId.substring(1));
  const nextNumber = lastNumber + 1;
  return `V${nextNumber.toString().padStart(3, '0')}`;
};

// @desc    Create a new vendor
// @route   POST /api/vendors
// @access  Private
const createVendor = async (req, res) => {
  try {
    const { name, email, phone, address, productsSupplied, totalPurchases, rating, status } = req.body;

    // Validation
    if (!name || !email || !phone || !address) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, phone, and address'
      });
    }

    // Check if email already exists
    const existingVendor = await Vendor.findOne({ email });
    if (existingVendor) {
      return res.status(400).json({
        success: false,
        message: 'Vendor with this email already exists'
      });
    }

    // Generate vendor ID
    const vendorId = await generateVendorId();

    // Create vendor
    const vendor = await Vendor.create({
      vendorId,
      name,
      email,
      phone,
      address,
      productsSupplied: productsSupplied || 0,
      totalPurchases: totalPurchases || 0,
      rating: rating || 0,
      status: status || 'active'
    });

    res.status(201).json({
      success: true,
      data: vendor,
      message: 'Vendor created successfully'
    });
  } catch (error) {
    console.error('Create vendor error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create vendor'
    });
  }
};

// @desc    Get all vendors with search and filter
// @route   GET /api/vendors
// @access  Private
const getVendors = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;

    // Build query
    let query = {};

    // Status filter
    if (status && status !== 'all') {
      query.status = status;
    }

    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const vendors = await Vendor.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Count total
    const total = await Vendor.countDocuments(query);

    res.status(200).json({
      success: true,
      data: vendors,
      pagination: {
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        total
      }
    });
  } catch (error) {
    console.error('Get vendors error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch vendors'
    });
  }
};

// @desc    Get single vendor by ID
// @route   GET /api/vendors/:id
// @access  Private
const getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    res.status(200).json({
      success: true,
      data: vendor
    });
  } catch (error) {
    console.error('Get vendor error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch vendor'
    });
  }
};

// @desc    Update vendor
// @route   PUT /api/vendors/:id
// @access  Private
const updateVendor = async (req, res) => {
  try {
    const { name, email, phone, address, productsSupplied, totalPurchases, rating, status } = req.body;

    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    // Check if email is being changed and if it already exists
    if (email && email !== vendor.email) {
      const existingVendor = await Vendor.findOne({ email });
      if (existingVendor) {
        return res.status(400).json({
          success: false,
          message: 'Vendor with this email already exists'
        });
      }
    }

    // Update fields
    vendor.name = name || vendor.name;
    vendor.email = email || vendor.email;
    vendor.phone = phone || vendor.phone;
    vendor.address = address || vendor.address;
    if (productsSupplied !== undefined) vendor.productsSupplied = productsSupplied;
    if (totalPurchases !== undefined) vendor.totalPurchases = totalPurchases;
    if (rating !== undefined) vendor.rating = rating;
    if (status) vendor.status = status;

    await vendor.save();

    res.status(200).json({
      success: true,
      data: vendor,
      message: 'Vendor updated successfully'
    });
  } catch (error) {
    console.error('Update vendor error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update vendor'
    });
  }
};

// @desc    Delete vendor
// @route   DELETE /api/vendors/:id
// @access  Private
const deleteVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    await Vendor.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Vendor deleted successfully'
    });
  } catch (error) {
    console.error('Delete vendor error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete vendor'
    });
  }
};

// @desc    Get vendor statistics
// @route   GET /api/vendors/stats
// @access  Private
const getVendorStats = async (req, res) => {
  try {
    const totalVendors = await Vendor.countDocuments();
    const activeVendors = await Vendor.countDocuments({ status: 'active' });
    const inactiveVendors = await Vendor.countDocuments({ status: 'inactive' });

    const purchasesResult = await Vendor.aggregate([
      {
        $group: {
          _id: null,
          totalPurchases: { $sum: '$totalPurchases' },
          avgRating: { $avg: '$rating' }
        }
      }
    ]);

    const stats = {
      totalVendors,
      activeVendors,
      inactiveVendors,
      totalPurchases: purchasesResult[0]?.totalPurchases || 0,
      averageRating: purchasesResult[0]?.avgRating || 0
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get vendor stats error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch vendor statistics'
    });
  }
};

module.exports = {
  createVendor,
  getVendors,
  getVendorById,
  updateVendor,
  deleteVendor,
  getVendorStats
};
