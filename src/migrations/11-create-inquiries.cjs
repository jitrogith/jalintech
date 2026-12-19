'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('inquiries', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      template_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'templates', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      service_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'services', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      inquiry_type: {
        type: Sequelize.ENUM('template', 'consultation', 'contact'),
        allowNull: false,
        defaultValue: 'template',
      },
      customer_name: { type: Sequelize.STRING(140), allowNull: false },
      company_name: { type: Sequelize.STRING(160), allowNull: true },
      whatsapp_number: { type: Sequelize.STRING(40), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: false },
      selected_template_name: { type: Sequelize.STRING(160), allowNull: true },
      project_requirements: { type: Sequelize.TEXT, allowNull: false },
      additional_notes: { type: Sequelize.TEXT, allowNull: true },
      status: {
        type: Sequelize.ENUM('New', 'Contacted', 'In Discussion', 'Quoted', 'Won', 'Lost'),
        allowNull: false,
        defaultValue: 'New',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('inquiries', ['status']);
    await queryInterface.addIndex('inquiries', ['created_at']);
    await queryInterface.addIndex('inquiries', ['template_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('inquiries');
  },
};
