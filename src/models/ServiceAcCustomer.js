const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'ServiceAcCustomer',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(140), allowNull: false },
      phone: { type: DataTypes.STRING(40), allowNull: false },
      email: { type: DataTypes.STRING(160), allowNull: true },
      address: { type: DataTypes.STRING(350), allowNull: true },
      area: { type: DataTypes.STRING(120), allowNull: true },
      customer_type: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'Personal' },
      ac_units_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      total_orders: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      last_service_at: { type: DataTypes.DATE, allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: 'serviceac_customers' }
  );
};
