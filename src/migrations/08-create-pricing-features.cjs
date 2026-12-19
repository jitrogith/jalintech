'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pricing_features', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      pricing_package_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'pricing_packages', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      feature_text: { type: Sequelize.STRING(255), allowNull: false },
      is_included: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('pricing_features', ['pricing_package_id', 'sort_order']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('pricing_features');
  },
};
