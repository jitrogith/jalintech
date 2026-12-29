'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      'UPDATE templates SET starting_price = 599000, updated_at = NOW()'
    );
  },

  async down(queryInterface) {
    // No-op restore: standardized pricing can be adjusted via Admin UI
    await queryInterface.sequelize.query('SELECT 1');
  },
};
