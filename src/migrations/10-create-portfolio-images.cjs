'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('portfolio_images', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      portfolio_project_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'portfolio_projects', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      image_url: { type: Sequelize.STRING(300), allowNull: false },
      caption: { type: Sequelize.STRING(200), allowNull: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('portfolio_images', ['portfolio_project_id', 'sort_order']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('portfolio_images');
  },
};
