const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');

/**
 * Helper functions for Order-Stock integration
 * Safely connects Orders to Products and Stock system
 * WITHOUT modifying existing Product/Stock logic
 */

/**
 * @desc    Validate and enrich order items with real product data
 * @param   {Array} items - Items from request [{ productId, quantity }]
 * @returns {Object} { isValid: Boolean, enrichedItems: Array, error: String, totalAmount: Number }
 *
 * Looks up real products, validates stock, calculates subtotals
 */
const validateAndEnrichItems = async (items) => {
  if (!items || !Array.isArray(items) || items.length === 0) {
    return { isValid: false, error: 'No items provided' };
  }

  const enrichedItems = [];
  let totalAmount = 0;

  for (const item of items) {
    // Validate item has productId
    if (!item.productId) {
      return { isValid: false, error: 'Item missing productId' };
    }

    // Find real product from database
    const product = await Product.findById(item.productId);
    if (!product) {
      return { isValid: false, error: `Product not found: ${item.productId}` };
    }

    const quantity = parseInt(item.quantity) || 1;
    if (quantity < 1) {
      return { isValid: false, error: `Invalid quantity for ${product.name}` };
    }

    // Check stock availability
    if (product.stock < quantity) {
      return {
        isValid: false,
        error: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${quantity}`
      };
    }

    // Calculate subtotal using REAL product price from database
    const price = product.price;
    const subtotal = price * quantity;

    enrichedItems.push({
      productId: product._id,
      productName: product.name,
      quantity,
      price,
      subtotal
    });

    totalAmount += subtotal;
  }

  return { isValid: true, enrichedItems, totalAmount };
};

/**
 * @desc    Deduct stock for order items using EXISTING stock system
 * @param   {Array} items - Enriched order items [{ productId, quantity, productName }]
 * @param   {String} orderId - Order ID for stock movement reason
 * @returns {Object} { success: Boolean, error: String }
 *
 * Uses existing StockMovement.create logic - NO REWRITES
 */
const deductStockForOrder = async (items, orderId) => {
  try {
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return { success: false, error: `Product not found during stock deduction: ${item.productId}` };
      }

      // Check stock again (safety)
      if (product.stock < item.quantity) {
        return {
          success: false,
          error: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`
        };
      }

      // Create stock movement using EXISTING model
      await StockMovement.create({
        product: item.productId,
        movementType: 'Out',
        quantity: item.quantity,
        reason: `Order ${orderId} - Sale`
      });

      // Update product stock directly (same as existing stockController logic)
      product.stock -= item.quantity;
      await product.save();
    }

    return { success: true };
  } catch (error) {
    console.error('Stock deduction error:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * @desc    Restore stock for cancelled order using EXISTING stock system
 * @param   {Array} items - Order items from cancelled order
 * @param   {String} orderId - Order ID for stock movement reason
 * @returns {Object} { success: Boolean, error: String }
 *
 * Uses existing StockMovement.create logic - NO REWRITES
 */
const restoreStockForCancelledOrder = async (items, orderId) => {
  try {
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        console.warn(`Product not found during stock restore: ${item.productId}`);
        continue; // Skip if product deleted, but don't fail
      }

      // Create stock movement using EXISTING model
      await StockMovement.create({
        product: item.productId,
        movementType: 'In',
        quantity: item.quantity,
        reason: `Order ${orderId} - Cancelled, stock restored`
      });

      // Restore product stock directly
      product.stock += item.quantity;
      await product.save();
    }

    return { success: true };
  } catch (error) {
    console.error('Stock restore error:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * @desc    Check if order status change requires stock adjustment
 * @param   {String} oldStatus - Previous order status
 * @param   {String} newStatus - New order status
 * @returns {String} Action: 'deduct', 'restore', or 'none'
 */
const getStockActionForStatusChange = (oldStatus, newStatus) => {
  // Order cancelled - restore stock
  if (newStatus === 'cancelled' && oldStatus !== 'cancelled') {
    return 'restore';
  }

  // Order uncancelled (moving from cancelled to active) - deduct stock again
  if (oldStatus === 'cancelled' && newStatus !== 'cancelled') {
    return 'deduct';
  }

  return 'none';
};

module.exports = {
  validateAndEnrichItems,
  deductStockForOrder,
  restoreStockForCancelledOrder,
  getStockActionForStatusChange
};
