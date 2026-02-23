const User = require('../models/User');

const roleCheck = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.userId);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      const normalizedAllowed = allowedRoles.map(r => (r ?? '').toString().trim().toUpperCase());
      const normalizedRole = (user.role ?? '').toString().trim().toUpperCase();
      if (!normalizedAllowed.includes(normalizedRole)) {
        return res.status(403).json({
          success: false,
          error: `Access denied. Required role: ${normalizedAllowed.join(' or ')}. Your role: ${normalizedRole || 'UNKNOWN'}`
        });
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  };
};

module.exports = roleCheck;
