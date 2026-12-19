'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pricing_packages', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(140), allowNull: false },
      slug: { type: Sequelize.STRING(160), allowNull: false, unique: true },
      subtitle: { type: Sequelize.STRING(255), allowNull: true },
      starting_price: { type: Sequelize.DECIMAL(14, 2), allowNull: true },
      price_label: { type: Sequelize.STRING(120), allowNull: true },
      is_custom: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_highlighted: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('pricing_packages', ['is_published', 'sort_order']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('pricing_packages');
  },
};
