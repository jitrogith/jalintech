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

function isAllowedOrigin(origin, req) {
  if (!origin) return true;
  if (env.corsOrigins.includes(origin)) return true;
  if (JALINTECH_ORIGIN_RE.test(origin)) return true;
  // In standalone client hosting mode, also allow exact matching Host header origin
  if (process.env.STANDALONE_MODE === 'true' && req?.headers?.host) {
    try {
      const parsed = new URL(origin);
      if (parsed.host.toLowerCase() === String(req.headers.host).toLowerCase()) {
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
        connectSrc: ["'self'", 'https://jalintech.com', 'https://*.jalintech.com', 'http://localhost:*'],
        frameSrc: ["'self'", 'https:'],
      },
    },
  })
);

app.use((req, res, next) =>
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
  })(req, res, next)
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Static uploaded assets
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.use('/api', apiLimiter, routes);

// Unified production serving: when built frontend is placed in backend/public_web
const publicWebDir = path.resolve(__dirname, '../public_web');
const publicIndexHtml = path.join(publicWebDir, 'index.html');
if (fs.existsSync(publicIndexHtml)) {
  app.use(express.static(publicWebDir));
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
