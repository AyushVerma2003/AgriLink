const express = require('express');
const router = express.Router();
const { getFarmerProfile, getNearbyFarmers } = require('../controllers/userController');

router.get('/farmers/nearby', getNearbyFarmers);
router.get('/farmers/:id', getFarmerProfile);

module.exports = router;
