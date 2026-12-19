'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('templates', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      category_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      name: { type: Sequelize.STRING(160), allowNull: false },
      slug: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      short_description: { type: Sequelize.STRING(500), allowNull: false },
      full_description: { type: Sequelize.TEXT, allowNull: true },
      starting_price: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      demo_route: { type: Sequelize.STRING(200), allowNull: false },
      cover_image: { type: Sequelize.STRING(300), allowNull: true },
      tech_stack: { type: Sequelize.JSON, allowNull: true },
      pages_included: { type: Sequelize.JSON, allowNull: true },
      responsive_support: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      popularity_score: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('templates', ['category_id']);
    await queryInterface.addIndex('templates', ['is_published', 'is_featured']);
    await queryInterface.addIndex('templates', ['starting_price']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('templates');
  },
};
