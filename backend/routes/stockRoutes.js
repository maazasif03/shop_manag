const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createStockMovement,
  getStockMovements,
  getStockStats,
  getStockMovementById
} = require('../controllers/stockController');

// Stock movement routes
router.post('/', protect, createStockMovement);
router.get('/', protect, getStockMovements);
router.get('/stats', protect, getStockStats);
router.get('/:id', protect, getStockMovementById);

module.exports = router;
