const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'ServiceAcConversionEvent',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      event_name: { type: DataTypes.STRING(60), allowNull: false },
      source_section: { type: DataTypes.STRING(80), allowNull: true },
      meta_label: { type: DataTypes.STRING(200), allowNull: true },
    },
    { tableName: 'serviceac_conversion_events', updatedAt: false }
  );
};
