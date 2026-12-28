const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'CarModel',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      car_brand_id: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING(120), allowNull: false },
      body_type: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'SUV' },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'car_models' }
  );
};
