'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('portfolio_projects', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(180), allowNull: false },
      slug: { type: Sequelize.STRING(200), allowNull: false, unique: true },
      category_name: { type: Sequelize.STRING(120), allowNull: false },
      summary: { type: Sequelize.STRING(500), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      challenge: { type: Sequelize.TEXT, allowNull: true },
      solution: { type: Sequelize.TEXT, allowNull: true },
      technologies: { type: Sequelize.JSON, allowNull: true },
      cover_image: { type: Sequelize.STRING(300), allowNull: true },
      demo_url: { type: Sequelize.STRING(255), allowNull: true },
      is_demo_sample: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('portfolio_projects', ['is_published', 'is_featured']);
    await queryInterface.addIndex('portfolio_projects', ['category_name']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('portfolio_projects');
  },
};
