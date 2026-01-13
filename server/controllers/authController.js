const User = require('../models/User');
const NGO = require('../models/NGO');
const jwt = require('jsonwebtoken');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone, address } = req.body;

    // Validate email format
    if (!email || !email.match(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email' });
    }

    // Check if user exists (case-insensitive)
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    let ngoId = null;
    
    // If role is NGO, create NGO profile first
    if (role === 'ngo') {
      const { ngoName, registrationNumber, panNumber, licenseNumber, description, city, state, pincode, website } = req.body;

      if (!ngoName || !registrationNumber || !panNumber || !licenseNumber) {
        return res.status(400).json({ 
          success: false, 
          message: 'Please provide all NGO details' 
        });
      }

      // Check if NGO already exists (case-insensitive for text fields)
      const ngoExists = await NGO.findOne({ 
        $or: [
          { registrationNumber: registrationNumber.toUpperCase() },
          { panNumber: panNumber.toUpperCase() },
          { licenseNumber: licenseNumber.toUpperCase() }
        ]
      });

      if (ngoExists) {
        return res.status(400).json({ 
          success: false, 
          message: 'NGO with these registration details already exists' 
        });
      }

      // Create NGO (pending verification)
      const ngo = await NGO.create({
        name: ngoName,
        registrationNumber: registrationNumber.toUpperCase(),
        panNumber: panNumber.toUpperCase(),
        licenseNumber: licenseNumber.toUpperCase(),
        description,
        address,
        city,
        state,
        pincode,
        website,
        documents: {
          registration: req.body.documents?.registration || '',
          pan: req.body.documents?.pan || '',
          license: req.body.documents?.license || ''
        },
        status: 'pending'
      });

      ngoId = ngo._id;
    }

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role,
      phone,
      address,
      ngoId
    });

    // Create token
    const token = user.getSignedJwtToken();

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    // Handle duplicate email error from MongoDB
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        success: false, 
        message: `This ${field} is already registered. Please use a different ${field}.` 
      });
    }
    
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide email and password' 
      });
    }

    // Check for user (case-insensitive)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Create token
    const token = user.getSignedJwtToken();

    let ngo = null;
    if (user.role === 'ngo' && user.ngoId) {
      ngo = await NGO.findById(user.ngoId);
    }

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        ngo: ngo
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    let ngo = null;
    if (user.role === 'ngo' && user.ngoId) {
      ngo = await NGO.findById(user.ngoId);
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        ngo: ngo
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

