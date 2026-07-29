const mongoose = require('mongoose');

/**
 * Order Item Schema
 * Embedded sub-document for order line items
 * Enhanced to support real Product references
 */
const orderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  productName: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  subtotal: {
    type: Number,
    required: true,
    min: [0, 'Subtotal cannot be negative']
  }
}, { _id: false });

/**
 * Order Schema
 * Main order document matching frontend requirements
 */
const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    index: true
  },
  customerId: {
    type: String,
    default: null
  },
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true
  },
  customerPhone: {
    type: String,
    default: '',
    trim: true
  },
  items: {
    type: [orderItemSchema],
    required: [true, 'Order must have at least one item'],
    validate: {
      validator: function(items) {
        return items && items.length > 0;
      },
      message: 'Order must contain at least one item'
    }
  },
  total: {
    type: Number,
    required: true,
    min: [0, 'Total cannot be negative']
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'processing', 'completed', 'cancelled'],
    default: 'processing'
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['cash', 'credit card', 'jazzcash'],
    default: 'cash'
  },
  notes: {
    type: String,
    default: '',
    trim: true
  }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

// Index for search performance
orderSchema.index({ customerName: 'text', orderId: 'text' });
orderSchema.index({ status: 1, createdAt: -1 });

/**
 * Pre-save middleware to auto-generate orderId
 * Format: ORD-001, ORD-002, etc.
 */
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.orderId) {
    try {
      // Find the highest order number
      const lastOrder = await this.constructor.findOne({
        orderId: { $regex: /^ORD-\d+$/ }
      }).sort({ orderId: -1 });

      let nextNumber = 1;
      if (lastOrder && lastOrder.orderId) {
        const match = lastOrder.orderId.match(/ORD-(\d+)/);
        if (match) {
          nextNumber = parseInt(match[1], 10) + 1;
        }
      }

      // Format with leading zeros (3 digits)
      this.orderId = `ORD-${String(nextNumber).padStart(3, '0')}`;
      next();
    } catch (error) {
      next(error);
    }
  } else {
    next();
  }
});

/**
 * Static method to calculate order total from items
 * Uses subtotal if available, otherwise calculates from price * quantity
 */
orderSchema.statics.calculateTotal = function(items) {
  return items.reduce((sum, item) => {
    if (item.subtotal !== undefined) {
      return sum + item.subtotal;
    }
    return sum + (item.price * item.quantity);
  }, 0);
};

/**
 * Instance method to recalculate total
 * Uses subtotal field when available for accuracy
 */
orderSchema.methods.recalculateTotal = function() {
  this.total = this.items.reduce((sum, item) => {
    if (item.subtotal !== undefined) {
      return sum + item.subtotal;
    }
    return sum + (item.price * item.quantity);
  }, 0);
  return this.total;
};

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
