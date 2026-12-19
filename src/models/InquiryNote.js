const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'InquiryNote',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      inquiry_id: { type: DataTypes.INTEGER, allowNull: false },
      user_id: { type: DataTypes.INTEGER, allowNull: true },
      note: { type: DataTypes.TEXT, allowNull: false },
    },
    { tableName: 'inquiry_notes' }
  );
};
