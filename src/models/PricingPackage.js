const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'PricingPackage',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(140), allowNull: false },
      slug: { type: DataTypes.STRING(160), allowNull: false, unique: true },
      subtitle: { type: DataTypes.STRING(255), allowNull: true },
      starting_price: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
      price_label: { type: DataTypes.STRING(120), allowNull: true },
      is_custom: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      is_highlighted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'pricing_packages' }
  );
};
