const env = require('./config/env');
const { sequelize } = require('./models');
const { ensureFloristReady } = require('./utils/ensureFlorist');
const { ensureClientAdminUser } = require('./utils/ensureClientAdminUser');
const app = require('./app');

async function start() {
  try {
    await sequelize.authenticate();
    console.log(`[DB] Connected to MySQL database "${env.db.name}" at ${env.db.host}:${env.db.port}`);

    ensureClientAdminUser().catch((err) => {
      console.error('[Auth Auto-Init Warning]', err.message);
    });

    ensureFloristReady().catch((err) => {
      console.error('[Florist Auto-Init Warning]', err.message);
    });

    app.listen(env.port, () => {
      console.log(`[API] JalinTech (PT. Jalin Sarana Bersama) server listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[Startup Error] Failed to connect to MySQL:', err.message);
    process.exit(1);
  }
}

start();
