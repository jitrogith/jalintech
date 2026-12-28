'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('car_brands', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(80), allowNull: false, unique: true },
      origin: { type: Sequelize.STRING(40), allowNull: false, defaultValue: 'Jepang' },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.createTable('car_models', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      car_brand_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'car_brands', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      name: { type: Sequelize.STRING(120), allowNull: false },
      body_type: { type: Sequelize.STRING(60), allowNull: false, defaultValue: 'SUV' },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.addIndex('car_models', ['car_brand_id', 'name'], {
      unique: true,
      name: 'car_models_brand_name_unique',
    });

    await queryInterface.createTable('car_listings', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      car_brand_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'car_brands', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      car_model_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'car_models', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      title: { type: Sequelize.STRING(180), allowNull: false },
      year: { type: Sequelize.INTEGER, allowNull: false },
      price: { type: Sequelize.BIGINT, allowNull: false },
      mileage: { type: Sequelize.STRING(60), allowNull: false },
      transmission: { type: Sequelize.STRING(40), allowNull: false, defaultValue: 'Automatic' },
      transmission_detail: { type: Sequelize.STRING(100), allowNull: true },
      engine: { type: Sequelize.STRING(100), allowNull: false },
      fuel: { type: Sequelize.STRING(40), allowNull: false, defaultValue: 'Bensin' },
      color: { type: Sequelize.STRING(80), allowNull: true },
      tax_until: { type: Sequelize.STRING(60), allowNull: true },
      plate_type: { type: Sequelize.STRING(100), allowNull: true },
      body_type: { type: Sequelize.STRING(60), allowNull: false, defaultValue: 'SUV' },
      badge: { type: Sequelize.STRING(60), allowNull: true },
      image_url: { type: Sequelize.STRING(300), allowNull: true },
      highlights: { type: Sequelize.JSON, allowNull: true },
      is_available: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.addIndex('car_listings', ['car_brand_id']);
    await queryInterface.addIndex('car_listings', ['car_model_id']);
    await queryInterface.addIndex('car_listings', ['is_published']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('car_listings');
    await queryInterface.dropTable('car_models');
    await queryInterface.dropTable('car_brands');
  },
};
