const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verifies the JWT sent in the Authorization header (Bearer token)
 * and attaches the authenticated user to req.user.
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    return next(new Error('Not authorized, no token provided'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      res.status(401);
      return next(new Error('Not authorized, user no longer exists or is inactive'));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    return next(new Error('Not authorized, token failed or expired'));
  }
};

/**
 * Restricts a route to specific roles.
 * Usage: authorize('farmer', 'admin')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      return next(new Error(
        `Role '${req.user ? req.user.role : 'guest'}' is not permitted to perform this action`
      ));
    }
    next();
  };
};

module.exports = { protect, authorize };
