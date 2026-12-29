const jwt = require('jsonwebtoken');
const env = require('../config/env');

const COOKIE_NAME = 'jalintech_token';

function isHttpsRequest(req) {
  if (!req) return false;
  if (req.secure) return true;
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  if (proto.split(',')[0].trim() === 'https') return true;
  const cfVisitor = String(req.headers['cf-visitor'] || '').toLowerCase();
  return cfVisitor.includes('"https"');
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

function getCookieOptions(req) {
  const https = isHttpsRequest(req) || process.env.FORCE_HTTPS === 'true';
  return {
    httpOnly: true,
    secure: https,
    sameSite: https ? 'strict' : 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  };
}

module.exports = {
  COOKIE_NAME,
  isHttpsRequest,
  signToken,
  verifyToken,
  getCookieOptions,
};
