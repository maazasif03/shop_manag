const express = require('express');
const router = express.Router();

const {
  signup,
  login,
  getMe,
  updateProfile,
  updatePassword,
  updateProfileImages
} = require('../controllers/authController');

const { protect } = require('../middleware/auth');
const {
  signupValidation,
  loginValidation,
  handleValidationErrors
} = require('../middleware/validation');
const upload = require('../middleware/upload');

// Public routes
router.post('/signup', upload, signupValidation, handleValidationErrors, signup);
router.post('/login', loginValidation, handleValidationErrors, login);

// Protected routes (require valid JWT token)
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);
router.put('/profile/images', protect, upload, updateProfileImages);

module.exports = router;
