const { body, validationResult } = require('express-validator');

// Validation rules for signup
const signupValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('adminKey')
    .notEmpty()
    .withMessage('Admin key is required'),
  body('shopName')
    .notEmpty()
    .trim()
    .withMessage('Shop name is required'),
  body('ownerName')
    .notEmpty()
    .trim()
    .withMessage('Owner name is required'),
  body('businessType')
    .notEmpty()
    .withMessage('Business type is required'),
  body('phone')
    .notEmpty()
    .trim()
    .withMessage('Phone number is required'),
  body('address')
    .notEmpty()
    .trim()
    .withMessage('Address is required')
];

// Validation rules for login
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

module.exports = {
  signupValidation,
  loginValidation,
  handleValidationErrors
};
