const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'ServiceAcService',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(160), allowNull: false },
      slug: { type: DataTypes.STRING(180), allowNull: false, unique: true },
      category: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'Perawatan' },
      short_description: { type: DataTypes.TEXT, allowNull: true },
      base_price: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 75000 },
      unit_label: { type: DataTypes.STRING(40), allowNull: false, defaultValue: '/unit' },
      duration_minutes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 45 },
      warranty_days: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
      image_url: { type: DataTypes.STRING(300), allowNull: true },
      is_popular: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: 'serviceac_services' }
  );
};
