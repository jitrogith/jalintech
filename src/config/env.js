const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT || 5000),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    name: process.env.DB_NAME || 'nexora_digital',
    user: process.env.DB_USER || 'root',
    pass: process.env.DB_PASS ?? '',
  },
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-before-production-secret-key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  uploadMaxSizeBytes: Number(process.env.UPLOAD_MAX_SIZE_MB || 5) * 1024 * 1024,
};

module.exports = env;
