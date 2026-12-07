const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getFarmerOrders,
  getOrderById,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');
const { orderValidation } = require('../middleware/validators');

router.get('/my-orders', protect, authorize('consumer'), getMyOrders);
router.get('/farmer-orders', protect, authorize('farmer'), getFarmerOrders);

router.route('/').post(protect, authorize('consumer'), orderValidation, createOrder);

router.route('/:id').get(protect, getOrderById);
router.put('/:id/status', protect, authorize('farmer', 'admin'), updateOrderStatus);

module.exports = router;
