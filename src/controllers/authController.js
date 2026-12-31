const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { COOKIE_NAME, signToken, getCookieOptions } = require('../utils/jwt');
const { ok, fail } = require('../utils/apiResponse');

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user || !user.is_active) {
      return fail(res, 'Invalid email or password', 401);
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return fail(res, 'Invalid email or password', 401);
    }

    await user.update({ last_login_at: new Date() });

    const token = signToken(user);
    res.cookie(COOKIE_NAME, token, getCookieOptions(req));

    return ok(
      res,
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        token,
      },
      'Signed in successfully'
    );
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  const opts = getCookieOptions(req);
  res.clearCookie(COOKIE_NAME, { path: '/', httpOnly: opts.httpOnly, secure: opts.secure, sameSite: opts.sameSite });
  return ok(res, null, 'Signed out successfully');
}

async function me(req, res) {
  return ok(res, req.user, 'Authenticated');
}

async function changePassword(req, res, next) {
  try {
    const { current_password, new_password } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user || !user.is_active) {
      return fail(res, 'Account not found', 404);
    }

    const valid = await bcrypt.compare(current_password, user.password_hash);
    if (!valid) {
      return fail(res, 'Password saat ini tidak sesuai', 400);
    }

    if (current_password === new_password) {
      return fail(res, 'Password baru tidak boleh sama dengan password lama', 400);
    }

    const passwordHash = await bcrypt.hash(new_password, 12);
    await user.update({ password_hash: passwordHash });

    return ok(res, null, 'Password admin berhasil diperbarui');
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout, me, changePassword };
