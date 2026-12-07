const User = require('../models/User');

// @desc    Get a public farmer profile (used on product detail pages)
// @route   GET /api/users/farmers/:id
// @access  Public
const getFarmerProfile = async (req, res) => {
  try {
    const farmer = await User.findOne({ _id: req.params.id, role: 'farmer' });

    if (!farmer) {
      res.status(404);
      throw new Error('Farmer not found');
    }

    res.json({ success: true, data: farmer });
  } catch (error) {
    const statusCode = error.message === 'Farmer not found' ? 404 : 400;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};

// @desc    Find farmers near a given coordinate
// @route   GET /api/users/farmers/nearby?lng=..&lat=..&distance=25
// @access  Public
const getNearbyFarmers = async (req, res) => {
  try {
    const { lng, lat, distance = 25 } = req.query;

    const farmers = await User.find({
      role: 'farmer',
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseFloat(distance) * 1000,
        },
      },
    }).select('name farmName address avatar location');

    res.json({ success: true, count: farmers.length, data: farmers });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getFarmerProfile, getNearbyFarmers };
