'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('client_websites');
    if (!tableInfo.custom_config) {
      await queryInterface.addColumn('client_websites', 'custom_config', {
        type: Sequelize.JSON,
        allowNull: true,
        after: 'description',
      });
    }
  },

  async down(queryInterface) {
    const tableInfo = await queryInterface.describeTable('client_websites');
    if (tableInfo.custom_config) {
      await queryInterface.removeColumn('client_websites', 'custom_config');
    }
  },
};
