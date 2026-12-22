'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('client_websites', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      category_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      company_name: {
        type: Sequelize.STRING(160),
        allowNull: false,
      },
      subdomain: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },
      logo_url: {
        type: Sequelize.STRING(300),
        allowNull: true,
      },
      address: {
        type: Sequelize.STRING(400),
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING(160),
        allowNull: true,
      },
      phone: {
        type: Sequelize.STRING(60),
        allowNull: false,
      },
      tagline: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      is_published: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    await queryInterface.addIndex('client_websites', ['category_id']);
    await queryInterface.addIndex('client_websites', ['is_published']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('client_websites');
  },
};
