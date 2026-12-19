const { fail } = require('../utils/apiResponse');

function authorize(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return fail(res, 'Authentication required', 401);
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      return fail(res, 'Forbidden: insufficient permissions', 403);
    }
    next();
  };
}

module.exports = authorize;
