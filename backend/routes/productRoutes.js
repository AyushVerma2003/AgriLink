const express = require('express');
const router = express.Router();
const {
  createProduct,
  getProducts,
  getNearbyProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyProducts,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { productValidation, nearbyQueryValidation } = require('../middleware/validators');
const { productImageUpload } = require('../middleware/upload');

// IMPORTANT: specific/static routes must be declared before the '/:id' route,
// otherwise Express will try to match "nearby" or "my-products" as an :id.
router.get('/nearby', nearbyQueryValidation, getNearbyProducts);
router.get('/my-products', protect, authorize('farmer'), getMyProducts);

router
  .route('/')
  .get(getProducts)
	.post(protect, authorize('farmer'), productImageUpload, productValidation, createProduct);

router
  .route('/:id')
  .get(getProductById)
	.put(protect, authorize('farmer'), productImageUpload, updateProduct)
  .delete(protect, authorize('farmer', 'admin'), deleteProduct);

module.exports = router;
