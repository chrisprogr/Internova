/**
 * Role-based authorization middleware factory.
 * Usage: authorize('admin') or authorize('student', 'admin')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied — role '${req.user.role}' is not authorized for this resource`,
      });
    }

    next();
  };
};

module.exports = authorize;
