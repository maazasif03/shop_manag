const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createVendor,
  getVendors,
  getVendorById,
  updateVendor,
  deleteVendor,
  getVendorStats
} = require('../controllers/vendorController');

// All routes are protected
router.use(protect);

// Routes
router.post('/', createVendor);
router.get('/', getVendors);
router.get('/stats', getVendorStats);
router.get('/:id', getVendorById);
router.put('/:id', updateVendor);
router.delete('/:id', deleteVendor);

module.exports = router;
