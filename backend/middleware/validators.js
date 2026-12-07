const { body, query, validationResult } = require('express-validator');

/**
 * Runs after a validator chain; if express-validator collected any
 * errors, responds 400 with the full list instead of reaching the controller.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['farmer', 'consumer'])
    .withMessage('Role must be farmer or consumer'),
  body('phone').optional().trim(),
  validate,
];

const loginValidation = [
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 1000 }),
  body('category')
    .isIn([
      'vegetables',
      'fruits',
      'grains',
      'dairy',
      'poultry',
      'spices',
      'pulses',
      'other',
    ])
    .withMessage('Invalid category'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('unit')
    .isIn(['kg', 'gram', 'quintal', 'ton', 'dozen', 'piece', 'litre'])
    .withMessage('Invalid unit'),
  body('quantityAvailable')
    .isFloat({ min: 0 })
    .withMessage('Quantity must be a positive number'),
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude'),
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  validate,
];

const nearbyQueryValidation = [
  query('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid lng is required'),
  query('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid lat is required'),
  query('distance')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Distance must be a positive number (km)'),
  validate,
];

const orderValidation = [
  body('items').isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('items.*.product').isMongoId().withMessage('Invalid product id'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('shippingAddress.street').trim().notEmpty().withMessage('Street is required'),
  body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
  body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
  body('shippingAddress.pincode').trim().notEmpty().withMessage('Pincode is required'),
  body('shippingAddress.phone').trim().notEmpty().withMessage('Phone is required'),
  validate,
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  productValidation,
  nearbyQueryValidation,
  orderValidation,
};
