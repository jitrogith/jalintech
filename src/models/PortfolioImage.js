const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'PortfolioImage',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      portfolio_project_id: { type: DataTypes.INTEGER, allowNull: false },
      image_url: { type: DataTypes.STRING(300), allowNull: false },
      caption: { type: DataTypes.STRING(200), allowNull: true },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: 'portfolio_images' }
  );
};
