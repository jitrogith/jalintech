const { DataTypes } = require('sequelize');
const { jsonColumn } = require('../utils/jsonColumn');

module.exports = (sequelize) => {
  return sequelize.define(
    'Service',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: DataTypes.STRING(160), allowNull: false },
      slug: { type: DataTypes.STRING(180), allowNull: false, unique: true },
      short_description: { type: DataTypes.STRING(400), allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: false },
      icon: { type: DataTypes.STRING(80), allowNull: true },
      key_features: jsonColumn(DataTypes, 'key_features', []),
      business_benefits: jsonColumn(DataTypes, 'business_benefits', []),
      use_cases: jsonColumn(DataTypes, 'use_cases', []),
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'services' }
  );
};
