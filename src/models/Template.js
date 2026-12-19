const { DataTypes } = require('sequelize');
const { jsonColumn } = require('../utils/jsonColumn');

module.exports = (sequelize) => {
  return sequelize.define(
    'Template',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      category_id: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING(160), allowNull: false },
      slug: { type: DataTypes.STRING(180), allowNull: false, unique: true },
      short_description: { type: DataTypes.STRING(500), allowNull: false },
      full_description: { type: DataTypes.TEXT, allowNull: true },
      starting_price: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      demo_route: { type: DataTypes.STRING(200), allowNull: false },
      cover_image: { type: DataTypes.STRING(300), allowNull: true },
      tech_stack: jsonColumn(DataTypes, 'tech_stack', []),
      pages_included: jsonColumn(DataTypes, 'pages_included', []),
      responsive_support: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      popularity_score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      is_featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'templates' }
  );
};
