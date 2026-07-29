const mongoose = require('mongoose');

/**
 * Product Schema
 * Matches the frontend Product interface exactly
 */
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    trim: true,
    uppercase: true,
    index: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    enum: {
      values: ['electronics', 'stationery', 'furniture', 'accessories', 'other'],
      message: 'Category must be electronics, stationery, furniture, accessories, or other'
    },
    default: 'other'
  },
  supplier: {
    type: String,
    required: [true, 'Supplier is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
    default: 0
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  reorderLevel: {
    type: Number,
    required: [true, 'Reorder level is required'],
    min: [0, 'Reorder level cannot be negative'],
    default: 0
  },
  description: {
    type: String,
    default: '',
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  image: {
    type: String,
    default: ''
  }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

// Indexes for search performance
productSchema.index({ name: 'text', sku: 'text', category: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ supplier: 1 });

/**
 * Virtual field for dynamic stock status
 * Not stored in DB, calculated on the fly
 */
productSchema.virtual('status').get(function() {
  if (this.stock === 0) {
    return 'out_of_stock';
  } else if (this.stock <= this.reorderLevel) {
    return 'low_stock';
  } else {
    return 'in_stock';
  }
});

/**
 * Method to get formatted status for UI
 */
productSchema.methods.getStatusDisplay = function() {
  const status = this.status;
  const statusMap = {
    'out_of_stock': { label: 'Out of Stock', color: 'red', className: 'bg-red-100 text-red-700 border-red-300' },
    'low_stock': { label: 'Low Stock', color: 'orange', className: 'bg-orange-100 text-orange-700 border-orange-300' },
    'in_stock': { label: 'In Stock', color: 'green', className: 'bg-green-100 text-green-700 border-green-300' }
  };
  return statusMap[status];
};

/**
 * Static method to calculate total inventory value
 */
productSchema.statics.getInventoryValue = async function() {
  const result = await this.aggregate([
    {
      $group: {
        _id: null,
        totalValue: { $sum: { $multiply: ['$price', '$stock'] } }
      }
    }
  ]);
  return result[0]?.totalValue || 0;
};

/**
 * Static method to get low stock products
 */
productSchema.statics.getLowStockProducts = async function() {
  return await this.find({
    $expr: { $lt: ['$stock', '$reorderLevel'] }
  });
};

/**
 * Static method to get stock statistics
 */
productSchema.statics.getStockStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalProducts: { $sum: 1 },
        totalStock: { $sum: '$stock' },
        avgPrice: { $avg: '$price' },
        totalValue: { $sum: { $multiply: ['$price', '$stock'] } },
        outOfStock: {
          $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] }
        },
        lowStock: {
          $sum: { $cond: [{ $and: [{ $gt: ['$stock', 0] }, { $lt: ['$stock', '$reorderLevel'] }] }, 1, 0] }
        }
      }
    }
  ]);
  
  // Get unique categories count
  const categories = await this.distinct('category');
  
  return {
    totalProducts: stats[0]?.totalProducts || 0,
    totalStock: stats[0]?.totalStock || 0,
    avgPrice: stats[0]?.avgPrice || 0,
    totalValue: stats[0]?.totalValue || 0,
    outOfStock: stats[0]?.outOfStock || 0,
    lowStock: stats[0]?.lowStock || 0,
    categoryCount: categories.length
  };
};

// Include virtual fields when converting to JSON
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
