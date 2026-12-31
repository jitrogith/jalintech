const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');
const env = require('./config/env');
const { isHttpsRequest } = require('./utils/jwt');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();
const JALINTECH_ORIGIN_RE = /^https:\/\/([a-z0-9-]+\.)?jalintech\.com$/i;

function getRequestHostname(req) {
  const raw = String(req?.headers?.['x-forwarded-host'] || req?.headers?.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (!raw) return '';
  return raw.replace(/:\d+$/, '');
}

function isAllowedOrigin(origin, req) {
  if (!origin) return true;
  if (env.corsOrigins.includes(origin)) return true;
  if (JALINTECH_ORIGIN_RE.test(origin)) return true;
  // Always allow same-host origin (critical for Vite module scripts & standalone client domains)
  const reqHostname = getRequestHostname(req);
  if (reqHostname) {
    try {
      const originHostname = new URL(origin).hostname.toLowerCase();
      if (originHostname === reqHostname || originHostname.replace(/^www\./, '') === reqHostname.replace(/^www\./, '')) {
        return true;
      }
    } catch {
      // ignore invalid origin header
    }
  }
  return false;
}

app.set('trust proxy', 1);

if (env.isProd && process.env.FORCE_HTTPS === 'true') {
  app.use((req, res, next) => {
    if (!isHttpsRequest(req) && req.headers.host) {
      const status = req.method === 'GET' || req.method === 'HEAD' ? 301 : 308;
      return res.redirect(status, `https://${req.headers.host}${req.originalUrl}`);
    }
    return next();
  });
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: ["'self'", 'https:', 'http://localhost:*'],
        frameSrc: ["'self'", 'https:'],
      },
    },
  })
);

// Serve static uploads & built frontend assets without blocking module/stylesheet crossorigin requests
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

const publicWebDir = path.resolve(__dirname, '../public_web');
const publicIndexHtml = path.join(publicWebDir, 'index.html');
if (fs.existsSync(publicIndexHtml)) {
  app.use(express.static(publicWebDir));
}

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

app.use(
  '/api',
  (req, res, next) =>
    cors({
      origin(origin, callback) {
        if (isAllowedOrigin(origin, req)) {
          return callback(null, true);
        }
        const err = new Error('Origin not allowed by CORS policy');
        err.status = 403;
        return callback(err);
      },
      credentials: true,
    })(req, res, next),
  apiLimiter,
  routes
);

// Unified production SPA fallback: when built frontend is placed in backend/public_web
if (fs.existsSync(publicIndexHtml)) {
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(publicIndexHtml);
  });
}

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found' });
});

app.use(errorHandler);

module.exports = app;
