const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'TemplateFeature',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      template_id: { type: DataTypes.INTEGER, allowNull: false },
      feature_text: { type: DataTypes.STRING(255), allowNull: false },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: 'template_features' }
  );
};
