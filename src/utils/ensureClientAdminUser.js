const bcrypt = require('bcryptjs');
const { User } = require('../models');

const CLIENT_ADMIN_USERNAME = 'adminuser';
const CLIENT_ADMIN_PASSWORD = 'Adminuser123#';

async function ensureClientAdminUser() {
  try {
    const existing = await User.findOne({ where: { email: CLIENT_ADMIN_USERNAME } });
    if (!existing) {
      const passwordHash = await bcrypt.hash(CLIENT_ADMIN_PASSWORD, 12);
      await User.create({
        name: 'Admin Website Klien',
        email: CLIENT_ADMIN_USERNAME,
        password_hash: passwordHash,
        role: 'editor',
        is_active: true,
      });
      console.log(`[Auth] Default client website admin "${CLIENT_ADMIN_USERNAME}" ensured.`);
    }
  } catch (err) {
    console.error('[Auth] ensureClientAdminUser error:', err.message);
  }
}

module.exports = {
  CLIENT_ADMIN_USERNAME,
  CLIENT_ADMIN_PASSWORD,
  ensureClientAdminUser,
};
