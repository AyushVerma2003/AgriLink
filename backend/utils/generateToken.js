const jwt = require('jsonwebtoken');

/**
 * Signs a JWT containing the user's id and role.
 * Kept as a pure utility so it's easily unit-testable.
 */
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

module.exports = generateToken;
