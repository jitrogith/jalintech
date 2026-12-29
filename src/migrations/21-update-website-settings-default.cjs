'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      `ALTER TABLE website_settings MODIFY COLUMN company_name VARCHAR(160) NOT NULL DEFAULT 'JalinTech'`
    );
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      `ALTER TABLE website_settings MODIFY COLUMN company_name VARCHAR(160) NOT NULL DEFAULT 'JalinTech'`
    );
  },
};
