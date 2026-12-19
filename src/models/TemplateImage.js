const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'TemplateImage',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      template_id: { type: DataTypes.INTEGER, allowNull: false },
      image_url: { type: DataTypes.STRING(300), allowNull: false },
      caption: { type: DataTypes.STRING(200), allowNull: true },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { tableName: 'template_images' }
  );
};
