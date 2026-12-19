'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('services', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(160), allowNull: false },
      slug: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      short_description: { type: Sequelize.STRING(400), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: false },
      icon: { type: Sequelize.STRING(80), allowNull: true },
      key_features: { type: Sequelize.JSON, allowNull: true },
      business_benefits: { type: Sequelize.JSON, allowNull: true },
      use_cases: { type: Sequelize.JSON, allowNull: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('services', ['is_published', 'sort_order']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('services');
  },
};
