const { User } = require('../models');
const { COOKIE_NAME, verifyToken } = require('../utils/jwt');
const { fail } = require('../utils/apiResponse');

async function authenticate(req, res, next) {
  try {
    const cookieToken = req.cookies?.[COOKIE_NAME];
    const header = req.headers.authorization || '';
    const bearerToken = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    const token = cookieToken || bearerToken;

    if (!token) {
      return fail(res, 'Authentication required', 401);
    }

    const decoded = verifyToken(token);
    const user = await User.findByPk(decoded.sub, {
      attributes: ['id', 'name', 'email', 'role', 'is_active'],
    });

    if (!user || !user.is_active) {
      return fail(res, 'Invalid or inactive account', 401);
    }

    req.user = user;
    next();
  } catch {
    return fail(res, 'Invalid or expired authentication token', 401);
  }
}

module.exports = authenticate;
