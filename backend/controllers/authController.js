const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user (farmer or consumer)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, farmName, address, longitude, latitude } =
      req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('An account with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'consumer',
      phone,
      farmName,
      address,
      location:
        longitude !== undefined && latitude !== undefined
          ? { type: 'Point', coordinates: [longitude, latitude] }
          : undefined,
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role),
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Authenticate user & return token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // password has `select: false` in the schema, so it must be explicitly requested
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('This account has been deactivated');
    }

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role),
      },
    });
  } catch (error) {
    const statusCode = error.message === 'Invalid email or password' ? 401 :
      error.message === 'This account has been deactivated' ? 403 : 400;

    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get the logged-in user's profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    // req.user is set by the `protect` middleware
    res.json({ success: true, data: req.user });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update the logged-in user's profile
// @route   PUT /api/auth/me
// @access  Private
const updateMe = async (req, res) => {
  try {
    const fieldsToUpdate = (({ name, phone, farmName, address, avatar }) => ({
      name,
      phone,
      farmName,
      address,
      avatar,
    }))(req.body);

    // Strip undefined keys so we don't overwrite existing values with `undefined`
    Object.keys(fieldsToUpdate).forEach(
      (key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    if (req.body.longitude !== undefined && req.body.latitude !== undefined) {
      fieldsToUpdate.location = {
        type: 'Point',
        coordinates: [req.body.longitude, req.body.latitude],
      };
    }

    const user = await User.findByIdAndUpdate(req.user._id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { registerUser, loginUser, getMe, updateMe };
