const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define(
    'ServiceAcRequest',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      request_code: { type: DataTypes.STRING(40), allowNull: false, unique: true },
      request_type: {
        type: DataTypes.ENUM('booking', 'quotation'),
        allowNull: false,
        defaultValue: 'booking',
      },
      customer_id: { type: DataTypes.INTEGER, allowNull: true },
      service_id: { type: DataTypes.INTEGER, allowNull: true },
      customer_name: { type: DataTypes.STRING(140), allowNull: false },
      phone: { type: DataTypes.STRING(40), allowNull: false },
      email: { type: DataTypes.STRING(160), allowNull: true },
      address: { type: DataTypes.STRING(350), allowNull: false },
      area: { type: DataTypes.STRING(120), allowNull: true },
      service_name: { type: DataTypes.STRING(160), allowNull: false },
      ac_type: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'Split Wall' },
      pk_size: { type: DataTypes.STRING(40), allowNull: false, defaultValue: '1 PK' },
      unit_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      estimated_total: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      preferred_date: { type: DataTypes.STRING(40), allowNull: true },
      preferred_slot: { type: DataTypes.STRING(60), allowNull: true },
      assigned_technician: { type: DataTypes.STRING(120), allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
      status: {
        type: DataTypes.ENUM('Baru', 'Dijadwalkan', 'Dikerjakan', 'Selesai', 'Dibatalkan'),
        allowNull: false,
        defaultValue: 'Baru',
      },
      conversion_source: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'web_form' },
    },
    { tableName: 'serviceac_requests' }
  );
};
