const { DataTypes } = require('sequelize');
const { jsonColumn } = require('../utils/jsonColumn');

module.exports = (sequelize) => {
  return sequelize.define(
    'PortfolioProject',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: DataTypes.STRING(180), allowNull: false },
      slug: { type: DataTypes.STRING(200), allowNull: false, unique: true },
      category_name: { type: DataTypes.STRING(120), allowNull: false },
      summary: { type: DataTypes.STRING(500), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      challenge: { type: DataTypes.TEXT, allowNull: true },
      solution: { type: DataTypes.TEXT, allowNull: true },
      technologies: jsonColumn(DataTypes, 'technologies', []),
      cover_image: { type: DataTypes.STRING(300), allowNull: true },
      demo_url: { type: DataTypes.STRING(255), allowNull: true },
      is_demo_sample: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      is_featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: 'portfolio_projects' }
  );
};
