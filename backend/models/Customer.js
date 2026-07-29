const mongoose = require('mongoose');

/**
 * Customer Schema
 * Lightweight - statistics are derived from Orders
 */
const customerSchema = new mongoose.Schema({
  customerId: {
    type: String,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    index: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email'],
    default: null
  },
  address: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Index for search performance
customerSchema.index({ name: 'text', phone: 'text' });

/**
 * Pre-save middleware to auto-generate customerId
 * Format: C001, C002, etc.
 */
customerSchema.pre('save', async function(next) {
  if (this.isNew && !this.customerId) {
    try {
      // Find the highest customer number
      const lastCustomer = await this.constructor.findOne({
        customerId: { $regex: /^C\d+$/ }
      }).sort({ customerId: -1 });

      let nextNumber = 1;
      if (lastCustomer && lastCustomer.customerId) {
        const match = lastCustomer.customerId.match(/C(\d+)/);
        if (match) {
          nextNumber = parseInt(match[1], 10) + 1;
        }
      }

      // Format with leading zeros (3 digits)
      this.customerId = `C${String(nextNumber).padStart(3, '0')}`;
      next();
    } catch (error) {
      next(error);
    }
  } else {
    next();
  }
});

/**
 * Static method to find or create customer by phone
 * This is the core linking logic between Orders and Customers
 */
customerSchema.statics.findOrCreateByPhone = async function(customerData) {
  const { name, phone, email, address } = customerData;

  if (!phone) {
    throw new Error('Phone number is required');
  }

  // Normalize phone (remove spaces, dashes for consistent matching)
  const normalizedPhone = phone.replace(/[\s\-]/g, '');

  // Try to find existing customer by phone
  let customer = await this.findOne({
    $or: [
      { phone: normalizedPhone },
      { phone: phone } // Also try original format
    ]
  });

  if (customer) {
    // Update name if provided and different
    if (name && name.trim() !== customer.name) {
      customer.name = name.trim();
    }
    // Update email if provided
    if (email !== undefined) {
      customer.email = email || customer.email;
    }
    // Update address if provided
    if (address !== undefined) {
      customer.address = address || customer.address;
    }
    await customer.save();
    return { customer, isNew: false };
  }

  // Create new customer
  customer = await this.create({
    name: name ? name.trim() : 'Unknown',
    phone: normalizedPhone,
    email: email || null,
    address: address || ''
  });

  return { customer, isNew: true };
};

const Customer = mongoose.model('Customer', customerSchema);

module.exports = Customer;
