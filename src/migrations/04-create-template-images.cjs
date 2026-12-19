'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('template_images', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      template_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'templates', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      image_url: { type: Sequelize.STRING(300), allowNull: false },
      caption: { type: Sequelize.STRING(200), allowNull: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('template_images', ['template_id', 'sort_order']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('template_images');
  },
};
