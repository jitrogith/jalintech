'use strict';

const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  async up(queryInterface) {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@jalintech.com').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminName = process.env.ADMIN_NAME || 'Administrator JalinTech';

    if (!adminPassword || adminPassword.length < 8) {
      throw new Error(
        'ADMIN_PASSWORD environment variable must be set (at least 8 characters) before running seeders.'
      );
    }

    const existingUsers = await queryInterface.sequelize.query(
      'SELECT id FROM users WHERE email = :email LIMIT 1',
      { replacements: { email: adminEmail }, type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (existingUsers.length === 0) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await queryInterface.bulkInsert('users', [
        {
          name: adminName,
          email: adminEmail,
          password_hash: passwordHash,
          role: 'super_admin',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }

    const existingClientAdmin = await queryInterface.sequelize.query(
      'SELECT id FROM users WHERE email = :email LIMIT 1',
      { replacements: { email: 'adminuser' }, type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (existingClientAdmin.length === 0) {
      const clientHash = await bcrypt.hash('Adminuser123#', 12);
      await queryInterface.bulkInsert('users', [
        {
          name: 'Admin Website Klien',
          email: 'adminuser',
          password_hash: clientHash,
          role: 'editor',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }

    const existingSettings = await queryInterface.sequelize.query(
      'SELECT id FROM website_settings LIMIT 1',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    if (existingSettings.length === 0) {
      await queryInterface.bulkInsert('website_settings', [
        {
          company_name: 'JalinTech',
          tagline: 'Solusi Website & Aplikasi Digital — PT. Jalin Sarana Bersama.',
          logo_url: '',
          whatsapp_number: '6281234567890',
          email: 'hello@jalintech.com',
          phone: '+62 812-3456-7890',
          address: 'Jl. Jenderal Sudirman Kav. 52-53, Jakarta Selatan',
          business_hours: 'Senin – Jumat, 09:00 – 18:00 WIB',
          google_maps_embed_url: '',
          social_links: JSON.stringify({
            instagram: 'https://instagram.com/jalintech.id',
            linkedin: 'https://linkedin.com/company/jalintech',
            github: 'https://github.com/jalintech',
          }),
          seo_title: 'JalinTech — Solusi Website & Aplikasi Digital | PT. Jalin Sarana Bersama',
          seo_description:
            'JalinTech (dikelola oleh PT. Jalin Sarana Bersama) membangun website company profile, toko online, landing page, dan aplikasi web bisnis siap pakai.',
          seo_keywords:
            'web development agency, website templates, company profile website, custom web application',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('website_settings', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
