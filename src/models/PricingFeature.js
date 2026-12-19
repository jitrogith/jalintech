const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'PricingFeature',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      pricing_package_id: { type: DataTypes.INTEGER, allowNull: false },
      feature_text: { type: DataTypes.STRING(255), allowNull: false },
      is_included: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: 'pricing_features' }
  );
};
