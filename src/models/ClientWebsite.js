const { DataTypes } = require('sequelize');
const { jsonColumn } = require('../utils/jsonColumn');

module.exports = (sequelize) => {
  return sequelize.define(
    'ClientWebsite',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      category_id: { type: DataTypes.INTEGER, allowNull: false },
      company_name: { type: DataTypes.STRING(160), allowNull: false },
      subdomain: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      logo_url: { type: DataTypes.STRING(300), allowNull: true },
      address: { type: DataTypes.STRING(400), allowNull: false },
      email: { type: DataTypes.STRING(160), allowNull: true },
      phone: { type: DataTypes.STRING(60), allowNull: false },
      tagline: { type: DataTypes.STRING(255), allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      custom_config: jsonColumn(DataTypes, 'custom_config', {}),
      is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'client_websites' }
  );
};
