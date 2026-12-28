const { DataTypes } = require('sequelize');
const { jsonColumn } = require('../utils/jsonColumn');

module.exports = (sequelize) => {
  return sequelize.define(
    'CarListing',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      car_brand_id: { type: DataTypes.INTEGER, allowNull: false },
      car_model_id: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING(180), allowNull: false },
      year: { type: DataTypes.INTEGER, allowNull: false },
      price: { type: DataTypes.BIGINT, allowNull: false },
      mileage: { type: DataTypes.STRING(60), allowNull: false },
      transmission: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'Automatic' },
      transmission_detail: { type: DataTypes.STRING(100), allowNull: true },
      engine: { type: DataTypes.STRING(100), allowNull: false },
      fuel: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'Bensin' },
      color: { type: DataTypes.STRING(80), allowNull: true },
      tax_until: { type: DataTypes.STRING(60), allowNull: true },
      plate_type: { type: DataTypes.STRING(100), allowNull: true },
      body_type: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'SUV' },
      badge: { type: DataTypes.STRING(60), allowNull: true },
      image_url: { type: DataTypes.STRING(300), allowNull: true },
      highlights: jsonColumn(DataTypes, 'highlights', []),
      is_available: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: 'car_listings' }
  );
};
