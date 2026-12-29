const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'ServiceAcPortfolio',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: DataTypes.STRING(180), allowNull: false },
      client_type: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'Rumah Tinggal' },
      location: { type: DataTypes.STRING(140), allowNull: false },
      service_done: { type: DataTypes.STRING(160), allowNull: false },
      summary: { type: DataTypes.TEXT, allowNull: true },
      image_url: { type: DataTypes.STRING(300), allowNull: true },
      completed_date: { type: DataTypes.STRING(40), allowNull: true },
      is_published: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: 'serviceac_portfolios' }
  );
};
