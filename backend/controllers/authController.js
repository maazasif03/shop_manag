const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @desc    Register new user (admin)
// @route   POST /api/auth/signup
// @access  Public
const signup = async (req, res) => {
  try {
    const {
      email,
      password,
      adminKey,
      shopName,
      ownerName,
      businessType,
      phone,
      address,
      city,
      state,
      zipCode
    } = req.body;

    // Check admin key
    if (adminKey !== process.env.ADMIN_KEY) {
      return res.status(400).json({
        success: false,
        message: 'Invalid admin key'
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Get file paths if uploaded
    const shopPhoto = req.files?.shopPhoto ? `/uploads/${req.files.shopPhoto[0].filename}` : '';
    const logo = req.files?.logo ? `/uploads/${req.files.logo[0].filename}` : '';

    // Create new user
    const user = await User.create({
      email,
      password,
      shopName,
      ownerName,
      businessType,
      phone,
      address,
      city: city || '',
      state: state || '',
      zipCode: zipCode || '',
      shopPhoto,
      logo
    });

    if (user) {
      // Generate token
      const token = generateToken(user._id);

      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: {
          user,
          token
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid user data'
      });
    }
  } catch (error) {
    console.error('Signup error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during signup',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Login attempt for email:', email);

    // Check for user email
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);

    console.log('Password comparison result for email:', email, '- Match:', isMatch);

    if (!isMatch) {
      console.log('Password mismatch for:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate token
    const token = generateToken(user._id);
    console.log('Token generated for user:', email, 'User ID:', user._id);

    // Return user data (password is excluded by toJSON method)
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    console.log('Update profile request body:', req.body);
    
    const {
      shopName,
      ownerName,
      businessType,
      phone,
      address,
      city,
      state,
      zipCode
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update fields
    if (shopName) user.shopName = shopName;
    if (ownerName) user.ownerName = ownerName;
    if (businessType) user.businessType = businessType;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (city !== undefined) user.city = city;
    if (state !== undefined) user.state = state;
    if (zipCode !== undefined) user.zipCode = zipCode;

    console.log('Saving user with business type:', user.businessType);
    const updatedUser = await user.save();
    console.log('User saved successfully');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Server error during profile update',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update password
// @route   PUT /api/auth/password
// @access  Private
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current password and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    // Get user with password
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    console.error('Update password error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during password update',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update user profile images
// @route   PUT /api/auth/profile/images
// @access  Private
const updateProfileImages = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update image paths if provided
    if (req.files?.shopPhoto) {
      user.shopPhoto = `/uploads/${req.files.shopPhoto[0].filename}`;
    }
    if (req.files?.logo) {
      user.logo = `/uploads/${req.files.logo[0].filename}`;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Images updated successfully',
      data: {
        shopPhoto: user.shopPhoto,
        logo: user.logo
      }
    });
  } catch (error) {
    console.error('Update images error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  signup,
  login,
  getMe,
  updateProfile,
  updatePassword,
  updateProfileImages
};
