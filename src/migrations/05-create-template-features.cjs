'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('template_features', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      template_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'templates', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      feature_text: { type: Sequelize.STRING(255), allowNull: false },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('template_features', ['template_id', 'sort_order']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('template_features');
  },
};
